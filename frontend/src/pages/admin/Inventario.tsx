import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { apiRequest } from '../../auth/api'
import { useAuth } from '../../auth/useAuth'

interface Product {
  id: number
  nombre: string
  categoria: string
  unidad: string
  stock: number
  stockMinimo: number
  activo: boolean
  bajoStock: boolean
}

interface Movement {
  id: string
  productoId: number
  producto: string
  unidad: string
  tipo: 'Ingreso' | 'Salida'
  cantidad: number
  motivo: string
  registradoPor: string
  fecha: string
}

const errorMessage = (cause: unknown, fallback: string) =>
  cause instanceof Error ? cause.message : fallback

export default function Inventario() {
  const { token } = useAuth()
  const [products, setProducts] = useState<Product[]>([])
  const [movements, setMovements] = useState<Movement[]>([])
  const [minimums, setMinimums] = useState<Record<number, string>>({})
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [productForm, setProductForm] = useState({
    nombre: '',
    categoria: '',
    unidad: '',
    stockInicial: '0',
    stockMinimo: '0',
  })
  const [movementForm, setMovementForm] = useState({
    productoId: '',
    tipo: 'Ingreso' as 'Ingreso' | 'Salida',
    cantidad: '1',
    motivo: '',
  })
  const [isSaving, setIsSaving] = useState(false)

  const fetchData = useCallback(() => {
    if (!token) return Promise.resolve<[Product[], Movement[]]>([[], []])
    return Promise.all([
      apiRequest<Product[]>('/inventory/products', { token }),
      apiRequest<Movement[]>('/inventory/movements', { token }),
    ])
  }, [token])

  const applyData = ([productsResult, movementsResult]: [Product[], Movement[]]) => {
    setProducts(productsResult)
    setMovements(movementsResult)
    setMinimums(
      Object.fromEntries(
        productsResult.map((product) => [product.id, String(product.stockMinimo)]),
      ),
    )
  }

  const loadData = useCallback(async () => {
    applyData(await fetchData())
  }, [fetchData])

  useEffect(() => {
    let active = true
    void fetchData()
      .then((result) => {
        if (active) applyData(result)
      })
      .catch((cause: unknown) => {
        if (active) setError(errorMessage(cause, 'No se pudo cargar el inventario.'))
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })
    return () => {
      active = false
    }
  }, [fetchData])

  const createProduct = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!token) return
    setIsSaving(true)
    setError('')
    setSuccess('')
    try {
      await apiRequest<Product>('/inventory/products', {
        method: 'POST',
        token,
        body: {
          ...productForm,
          stockInicial: Number(productForm.stockInicial),
          stockMinimo: Number(productForm.stockMinimo),
        },
      })
      await loadData()
      setProductForm({ nombre: '', categoria: '', unidad: '', stockInicial: '0', stockMinimo: '0' })
      setSuccess('Producto registrado y stock inicial asentado en el historial.')
    } catch (cause) {
      setError(errorMessage(cause, 'No se pudo registrar el producto.'))
    } finally {
      setIsSaving(false)
    }
  }

  const registerMovement = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!token) return
    setIsSaving(true)
    setError('')
    setSuccess('')
    try {
      await apiRequest<Movement>(
        `/inventory/products/${movementForm.productoId}/movements`,
        {
          method: 'POST',
          token,
          body: {
            tipo: movementForm.tipo,
            cantidad: Number(movementForm.cantidad),
            motivo: movementForm.motivo,
          },
        },
      )
      await loadData()
      setMovementForm({ ...movementForm, cantidad: '1', motivo: '' })
      setSuccess('Movimiento registrado y stock actualizado.')
    } catch (cause) {
      setError(errorMessage(cause, 'No se pudo registrar el movimiento.'))
    } finally {
      setIsSaving(false)
    }
  }

  const updateMinimum = async (product: Product) => {
    if (!token) return
    setError('')
    setSuccess('')
    try {
      const updated = await apiRequest<Product>(`/inventory/products/${product.id}`, {
        method: 'PATCH',
        token,
        body: { stockMinimo: Number(minimums[product.id]) },
      })
      setProducts((current) =>
        current.map((item) => item.id === product.id ? updated : item),
      )
      setSuccess(`Mínimo de stock actualizado para ${product.nombre}.`)
    } catch (cause) {
      setError(errorMessage(cause, 'No se pudo actualizar el mínimo de stock.'))
    }
  }

  const setProductActive = async (product: Product, active: boolean) => {
    if (!token) return
    setError('')
    setSuccess('')
    try {
      const updated = await apiRequest<Product>(
        `/inventory/products/${product.id}${active ? '/restore' : ''}`,
        { method: active ? 'PATCH' : 'DELETE', token },
      )
      setProducts((current) =>
        current.map((item) => item.id === product.id ? updated : item),
      )
      setSuccess(active ? 'Producto restaurado.' : 'Producto desactivado sin borrar su historial.')
    } catch (cause) {
      setError(errorMessage(cause, 'No se pudo actualizar el producto.'))
    }
  }

  const activeProducts = products.filter((product) => product.activo)

  return (
    <main className="pagina-admin">
      <div className="contenedor">
        <div className="encabezado-admin">
          <div>
            <span className="etiqueta">Administración</span>
            <h1>Inventario</h1>
            <p>Registra productos, entradas y salidas; el historial conserva quién realizó cada movimiento.</p>
          </div>
        </div>
        {error && <p className="mensaje-error" role="alert">{error}</p>}
        {success && <p className="mensaje-exito" role="status">{success}</p>}

        <div className="modulos-formularios">
          <form className="formulario formulario-modulo" onSubmit={createProduct}>
            <h2>Nuevo producto</h2>
            <label>Nombre<input value={productForm.nombre} minLength={2} maxLength={100} onChange={(event) => setProductForm({ ...productForm, nombre: event.target.value })} required /></label>
            <label>Categoría<input value={productForm.categoria} minLength={2} maxLength={80} onChange={(event) => setProductForm({ ...productForm, categoria: event.target.value })} required /></label>
            <label>Unidad<input value={productForm.unidad} minLength={1} maxLength={20} placeholder="kg, unidad, caja..." onChange={(event) => setProductForm({ ...productForm, unidad: event.target.value })} required /></label>
            <label>Stock inicial<input type="number" min={0} step={1} value={productForm.stockInicial} onChange={(event) => setProductForm({ ...productForm, stockInicial: event.target.value })} required /></label>
            <label>Mínimo de stock<input type="number" min={0} step={1} value={productForm.stockMinimo} onChange={(event) => setProductForm({ ...productForm, stockMinimo: event.target.value })} required /></label>
            <button type="submit" className="boton-admin" disabled={isSaving}>Registrar producto</button>
          </form>

          <form className="formulario formulario-modulo" onSubmit={registerMovement}>
            <h2>Registrar movimiento</h2>
            <label>Producto
              <select value={movementForm.productoId} onChange={(event) => setMovementForm({ ...movementForm, productoId: event.target.value })} required>
                <option value="">Selecciona un producto</option>
                {activeProducts.map((product) => <option key={product.id} value={product.id}>{product.nombre} · stock {product.stock} {product.unidad}</option>)}
              </select>
            </label>
            <label>Tipo
              <select value={movementForm.tipo} onChange={(event) => setMovementForm({ ...movementForm, tipo: event.target.value as 'Ingreso' | 'Salida' })}>
                <option>Ingreso</option>
                <option>Salida</option>
              </select>
            </label>
            <label>Cantidad<input type="number" min={1} step={1} value={movementForm.cantidad} onChange={(event) => setMovementForm({ ...movementForm, cantidad: event.target.value })} required /></label>
            <label>Motivo<input value={movementForm.motivo} minLength={5} maxLength={300} onChange={(event) => setMovementForm({ ...movementForm, motivo: event.target.value })} required /></label>
            <button type="submit" className="boton-admin" disabled={isSaving || !activeProducts.length}>Guardar movimiento</button>
          </form>
        </div>

        <section className="panel-modulo">
          <h2>Productos y alertas de stock</h2>
          {isLoading ? (
            <p role="status">Cargando inventario…</p>
          ) : (
            <div className="tabla-contenedor">
              <table>
                <thead><tr><th>Producto</th><th>Stock actual</th><th>Mínimo</th><th>Estado</th><th>Registro</th><th>Acciones</th></tr></thead>
                <tbody>
                  {products.map((product) => (
                    <tr key={product.id} className={!product.activo ? 'fila-inactiva' : undefined}>
                      <td><strong>{product.nombre}</strong><br /><small>{product.categoria} · {product.unidad}</small></td>
                      <td>{product.stock} {product.unidad}</td>
                      <td>
                        <div className="stock-minimo-control">
                          <input aria-label={`Mínimo de ${product.nombre}`} type="number" min={0} step={1} value={minimums[product.id] ?? product.stockMinimo} onChange={(event) => setMinimums({ ...minimums, [product.id]: event.target.value })} disabled={!product.activo} />
                          {product.activo && <button type="button" onClick={() => void updateMinimum(product)}>Guardar</button>}
                        </div>
                      </td>
                      <td>{product.activo ? product.bajoStock ? <span className="alerta-stock-bajo">Stock bajo</span> : <span className="estado estado-disponible">Normal</span> : <span className="estado estado-eliminado">Inactivo</span>}</td>
                      <td>{product.activo ? 'Activo' : 'Inactivo'}</td>
                      <td>
                        {product.activo
                          ? <button type="button" className="accion-peligro" onClick={() => void setProductActive(product, false)}>Desactivar</button>
                          : <button type="button" onClick={() => void setProductActive(product, true)}>Restaurar</button>}
                      </td>
                    </tr>
                  ))}
                  {!products.length && <tr><td colSpan={6}>Aún no hay productos de inventario.</td></tr>}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="panel-modulo">
          <h2>Movimientos recientes</h2>
          <div className="tabla-contenedor">
            <table>
              <thead><tr><th>Fecha</th><th>Producto</th><th>Movimiento</th><th>Motivo</th><th>Registrado por</th></tr></thead>
              <tbody>
                {movements.map((movement) => (
                  <tr key={movement.id}>
                    <td>{new Date(movement.fecha).toLocaleString('es-BO')}</td>
                    <td>{movement.producto}</td>
                    <td>{movement.tipo}: {movement.cantidad} {movement.unidad}</td>
                    <td>{movement.motivo}</td>
                    <td>{movement.registradoPor}</td>
                  </tr>
                ))}
                {!movements.length && <tr><td colSpan={5}>Aún no hay movimientos registrados.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  )
}
