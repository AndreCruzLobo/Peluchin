import { Test } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { Role, type User } from '../generated/prisma/client.js';
import { UsersService } from '../users/users.service.js';
import { AuthService } from './auth.service.js';
import { GoogleRecaptchaService } from './google-recaptcha.service.js';

describe('AuthService', () => {
  let authService: AuthService;
  const usuario: User = {
    id: 'usuario-1',
    nombre: 'Lucía',
    apellido: 'Mendoza',
    email: 'lucia@correo.bo',
    username: 'lucia',
    telefono: '+591 70000000',
    passwordHash: '',
    role: Role.USER,
    activo: true,
    failedLoginAttempts: 0,
    lockedUntil: null,
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    updatedAt: new Date('2026-01-01T00:00:00.000Z'),
  };
  const usersService = {
    create: vi.fn(),
    findForAuthentication: vi.fn(),
    findOne: vi.fn(),
    recordFailedLogin: vi.fn(),
    resetLoginFailures: vi.fn(),
  };
  const jwtService = {
    signAsync: vi.fn(),
  };
  const googleRecaptchaService = {
    verifyToken: vi.fn(),
  };
  const recaptchaToken = 'token-google';

  beforeEach(async () => {
    vi.clearAllMocks();
    usuario.passwordHash = await bcrypt.hash('Segura123!', 4);
    usuario.lockedUntil = null;
    usersService.findForAuthentication.mockResolvedValue(usuario);
    usersService.recordFailedLogin.mockResolvedValue({
      failedLoginAttempts: 1,
      lockedUntil: null,
    });
    usersService.resetLoginFailures.mockResolvedValue(undefined);
    jwtService.signAsync.mockResolvedValue('token-de-prueba');
    googleRecaptchaService.verifyToken.mockResolvedValue(undefined);

    const moduleRef = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: usersService },
        { provide: JwtService, useValue: jwtService },
        { provide: GoogleRecaptchaService, useValue: googleRecaptchaService },
      ],
    }).compile();

    authService = moduleRef.get(AuthService);
  });

  it('inicia sesión con correo y emite un JWT con el rol de la cuenta', async () => {
    const resultado = await authService.login({
      identifier: 'LUCIA@CORREO.BO',
      password: 'Segura123!',
      recaptchaToken,
    });

    expect(resultado.accessToken).toBe('token-de-prueba');
    expect(resultado.user.email).toBe('lucia@correo.bo');
    expect(googleRecaptchaService.verifyToken).toHaveBeenCalledWith(recaptchaToken);
    expect(usersService.resetLoginFailures).toHaveBeenCalledWith('usuario-1');
    expect(jwtService.signAsync).toHaveBeenCalledWith({
      sub: 'usuario-1',
      email: 'lucia@correo.bo',
      role: 'user',
    });
  });

  it('rechaza credenciales incorrectas sin emitir un token', async () => {
    await expect(
      authService.login({
        identifier: 'lucia',
        password: 'incorrecta',
        recaptchaToken,
      }),
    ).rejects.toThrow('Credenciales no válidas.');

    expect(usersService.recordFailedLogin).toHaveBeenCalledWith(
      'usuario-1',
      3,
      15 * 60 * 1000,
    );
    expect(jwtService.signAsync).not.toHaveBeenCalled();
  });

  it('rechaza cuentas desactivadas aunque la contraseña sea correcta', async () => {
    usersService.findForAuthentication.mockResolvedValue({
      ...usuario,
      activo: false,
    });

    await expect(
      authService.login({
        identifier: 'lucia',
        password: 'Segura123!',
        recaptchaToken,
      }),
    ).rejects.toThrow('Credenciales no válidas.');

    expect(jwtService.signAsync).not.toHaveBeenCalled();
  });

  it('bloquea la cuenta en el tercer intento fallido', async () => {
    let intentosFallidos = 0;
    usersService.recordFailedLogin.mockImplementation(async () => {
      intentosFallidos += 1;
      return {
        failedLoginAttempts: intentosFallidos,
        lockedUntil:
          intentosFallidos === 3 ? new Date(Date.now() + 15 * 60 * 1000) : null,
      };
    });

    const intento = () =>
      authService.login({
        identifier: 'lucia',
        password: 'incorrecta',
        recaptchaToken,
      });

    await expect(intento()).rejects.toThrow('Credenciales no válidas.');
    await expect(intento()).rejects.toThrow('Credenciales no válidas.');
    await expect(intento()).rejects.toThrow(
      'La cuenta está bloqueada temporalmente.',
    );

    expect(usersService.recordFailedLogin).toHaveBeenCalledTimes(3);
  });

  it('no consulta credenciales si Google rechaza el token reCAPTCHA', async () => {
    googleRecaptchaService.verifyToken.mockRejectedValue(
      new Error('La verificación reCAPTCHA no es válida.'),
    );

    await expect(
      authService.login({
        identifier: 'lucia',
        password: 'Segura123!',
        recaptchaToken,
      }),
    ).rejects.toThrow('La verificación reCAPTCHA no es válida.');

    expect(usersService.findForAuthentication).not.toHaveBeenCalled();
  });

  it('rechaza una cuenta que aún está dentro del periodo de bloqueo', async () => {
    usersService.findForAuthentication.mockResolvedValue({
      ...usuario,
      lockedUntil: new Date(Date.now() + 60_000),
    });

    await expect(
      authService.login({
        identifier: 'lucia',
        password: 'Segura123!',
        recaptchaToken,
      }),
    ).rejects.toThrow('La cuenta está bloqueada temporalmente.');

    expect(usersService.recordFailedLogin).not.toHaveBeenCalled();
    expect(jwtService.signAsync).not.toHaveBeenCalled();
  });

  it('verifica reCAPTCHA antes de registrar una cuenta nueva', async () => {
    usersService.create.mockResolvedValue({
      id: 'usuario-2',
      nombre: 'Lucía',
      apellido: 'Mendoza',
      email: 'nueva@correo.bo',
      username: null,
      telefono: '+591 70000001',
      role: 'user',
      activo: true,
      createdAt: '2026-01-01T00:00:00.000Z',
    });

    const resultado = await authService.register({
      nombre: 'Lucía',
      apellido: 'Mendoza',
      email: 'nueva@correo.bo',
      telefono: '+591 70000001',
      password: 'Segura123!',
      recaptchaToken,
    });

    expect(googleRecaptchaService.verifyToken).toHaveBeenCalledWith(recaptchaToken);
    expect(usersService.create).toHaveBeenCalledWith({
      nombre: 'Lucía',
      apellido: 'Mendoza',
      email: 'nueva@correo.bo',
      username: undefined,
      telefono: '+591 70000001',
      password: 'Segura123!',
    });
    expect(resultado.accessToken).toBe('token-de-prueba');
  });

  it('rechaza el registro si Google reCAPTCHA falla', async () => {
    googleRecaptchaService.verifyToken.mockRejectedValue(
      new Error('La verificación reCAPTCHA no es válida.'),
    );

    await expect(
      authService.register({
        nombre: 'Lucía',
        apellido: 'Mendoza',
        email: 'nueva@correo.bo',
        telefono: '+591 70000001',
        password: 'Segura123!',
        recaptchaToken,
      }),
    ).rejects.toThrow('La verificación reCAPTCHA no es válida.');

    expect(usersService.create).not.toHaveBeenCalled();
  });
});
