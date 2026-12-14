import { BadRequestException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service.js';
import { InventoryService } from './inventory.service.js';

describe('InventoryService', () => {
  let inventoryService: InventoryService;
  const transaction = {
    inventoryProduct: {
      findUnique: vi.fn(),
      updateMany: vi.fn(),
    },
    inventoryMovement: {
      create: vi.fn(),
    },
  };
  const prismaService = {
    $transaction: vi.fn(
      (callback: (tx: typeof transaction) => Promise<unknown>) =>
        callback(transaction),
    ),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [
        InventoryService,
        { provide: PrismaService, useValue: prismaService },
      ],
    }).compile();
    inventoryService = moduleRef.get(InventoryService);
  });

  it('rejects a stock exit when the product has insufficient quantity', async () => {
    transaction.inventoryProduct.findUnique.mockResolvedValue({
      id: 1,
      activo: true,
    });
    transaction.inventoryProduct.updateMany.mockResolvedValue({ count: 0 });

    await expect(
      inventoryService.createMovement(
        1,
        { tipo: 'Salida', cantidad: 3, motivo: 'Entrega de alimento' },
        'admin-1',
      ),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(transaction.inventoryMovement.create).not.toHaveBeenCalled();
  });
});
