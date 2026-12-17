<template>
  <Layout>
    <i class="load" v-if="loading"></i>

    <section v-if="!loading" class="store-promotions-section">
      <div class="notification is-light" style="margin-bottom: 1.5rem; display: flex; justify-content: space-between; align-items: center;">
        <div>
          <h1 class="title is-4" style="margin-bottom: 0.25rem;">
            <i class="fas fa-tags has-text-primary"></i> Promociones en Tienda
          </h1>
          <p class="subtitle is-6 has-text-grey">
            Configura promociones por tramos de US$100 de compra en la quincena.
          </p>
        </div>
        <button class="button is-primary" @click="openCreateModal">
          <span class="icon"><i class="fas fa-plus"></i></span>
          <span>Nueva Promoción</span>
        </button>
      </div>

      <div class="box" style="margin-bottom: 1.25rem;">
        <div class="level" style="margin-bottom: 0;">
          <div class="level-left">
            <div>
              <p class="has-text-weight-bold" style="margin-bottom: 0.25rem;">
                Permitir una de cada promoción por cada US$ 100
              </p>
              <p class="is-size-7 has-text-grey">
                {{
                  allowOneEachPer100
                    ? 'Activado: por cada US$ 100, el socio puede comprar hasta una unidad de cada promoción distinta disponible, respetando el máximo individual de cada promoción.'
                    : 'Desactivado: por cada US$ 100, el socio elige una sola promoción entre todas las disponibles.'
                }}
              </p>
            </div>
          </div>
          <div class="level-right">
            <div class="field">
              <input
                id="switch-allow-one-each"
                type="checkbox"
                class="switch is-rounded is-success"
                v-model="allowOneEachPer100"
                :disabled="savingSettings"
                @change="toggleMode"
              />
              <label for="switch-allow-one-each">
                <span :class="allowOneEachPer100 ? 'has-text-success has-text-weight-semibold' : 'has-text-grey'">
                  {{ allowOneEachPer100 ? 'Activado' : 'Desactivado' }}
                </span>
              </label>
            </div>
          </div>
        </div>
      </div>

      <div class="box">
        <div class="table-container">
          <table class="table is-fullwidth is-striped is-hoverable">
            <thead>
              <tr>
                <th style="width: 40px">#</th>
                <th style="width: 90px">Foto</th>
                <th>Nombre</th>
                <th>Precio Venta</th>
                <th>Valor a Comisionar</th>
                <th>Máximo por socio</th>
                <th>Estado</th>
                <th style="width: 180px; text-align: center;">Acciones</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="promotions.length === 0">
                <td colspan="8" class="has-text-centered has-text-grey py-5">
                  No hay promociones registradas. Haz clic en "Nueva Promoción" para crear una.
                </td>
              </tr>
              <tr v-for="(promo, index) in promotions" :key="promo.id">
                <th>{{ index + 1 }}</th>
                <td>
                  <figure class="image is-48x48" style="display: flex; align-items: center; justify-content: center; background: #f5f5f5; border-radius: 6px; overflow: hidden;">
                    <img v-if="promo.img" :src="promo.img" :alt="promo.name" style="max-height: 48px; width: auto; object-fit: contain;">
                    <span v-else class="has-text-grey-light" style="font-size: 11px;">Sin foto</span>
                  </figure>
                </td>
                <td>
                  <strong>{{ promo.name }}</strong>
                </td>
                <td>
                  <span class="has-text-weight-bold has-text-dark">$ {{ formatMoney(promo.price) }}</span>
                </td>
                <td>
                  <span class="has-text-weight-semibold has-text-info">$ {{ formatMoney(promo.val) }}</span>
                </td>
                <td>
                  <span class="tag is-primary is-light has-text-weight-bold">
                    Máx. {{ promo.units_per_100 || 1 }} por socio
                  </span>
                </td>
                <td>
                  <div class="field">
                    <input
                      :id="`switch-${promo.id}`"
                      type="checkbox"
                      class="switch is-rounded is-small is-success"
                      :checked="promo.active"
                      @change="toggleStatus(promo)"
                    />
                    <label :for="`switch-${promo.id}`">
                      <span :class="promo.active ? 'has-text-success has-text-weight-semibold' : 'has-text-grey'">
                        {{ promo.active ? 'Activa' : 'Inactiva' }}
                      </span>
                    </label>
                  </div>
                </td>
                <td style="text-align: center;">
                  <div class="buttons is-centered are-small">
                    <button class="button is-info is-outlined" @click="openEditModal(promo)" title="Editar">
                      <span class="icon"><i class="fas fa-edit"></i></span>
                      <span>Editar</span>
                    </button>
                    <button class="button is-danger is-outlined" @click="confirmDelete(promo)" title="Eliminar">
                      <span class="icon"><i class="fas fa-trash"></i></span>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- Modal Crear / Editar Promoción -->
    <div class="modal" :class="{ 'is-active': showModal }">
      <div class="modal-background" @click="closeModal"></div>
      <div class="modal-card" style="max-width: 580px;">
        <header class="modal-card-head">
          <p class="modal-card-title">
            <i class="fas fa-tags"></i>
            {{ isEditing ? 'Editar Promoción' : 'Nueva Promoción' }}
          </p>
          <button class="delete" aria-label="close" @click="closeModal"></button>
        </header>

        <section class="modal-card-body">
          <div class="field">
            <label class="label">Nombre de la promoción <span class="has-text-danger">*</span></label>
            <div class="control">
              <input
                class="input"
                type="text"
                placeholder="Ej. Pack Quincenal Café Ganoderma"
                v-model="form.name"
              />
            </div>
            <p class="help">Nombre visible en la tienda, el carrito y el pedido.</p>
          </div>

          <div class="field">
            <label class="label">Foto de la tarjeta</label>
            <div class="control">
              <ProductImageInput v-model="form.img" />
            </div>
            <p class="help">Sube una imagen desde tu equipo o pega el enlace directo.</p>
          </div>

          <div class="columns">
            <div class="column is-6">
              <div class="field">
                <label class="label">Precio de venta (US$) <span class="has-text-danger">*</span></label>
                <div class="control has-icons-left">
                  <input
                    class="input"
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                    v-model.number="form.price"
                  />
                  <span class="icon is-left"><i class="fas fa-dollar-sign"></i></span>
                </div>
                <p class="help">Importe en dólares que el usuario paga por cada unidad.</p>
              </div>
            </div>

            <div class="column is-6">
              <div class="field">
                <label class="label">Valor a comisionar (US$) <span class="has-text-danger">*</span></label>
                <div class="control has-icons-left">
                  <input
                    class="input"
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                    v-model.number="form.val"
                  />
                  <span class="icon is-left"><i class="fas fa-coins"></i></span>
                </div>
                <p class="help">Base en dólares por unidad para comisiones.</p>
              </div>
            </div>
          </div>

          <div class="columns">
            <div class="column is-6">
              <div class="field">
                <label class="label">Máximo de compras por socio para esta promoción <span class="has-text-danger">*</span></label>
                <div class="control has-icons-left">
                  <input
                    class="input"
                    type="number"
                    step="1"
                    min="1"
                    placeholder="1"
                    v-model.number="form.units_per_100"
                  />
                  <span class="icon is-left"><i class="fas fa-box-open"></i></span>
                </div>
                <p class="help">Limita cuántas veces puede repetirse esta misma promoción en distintos tramos de US$ 100 (en ambos modos). Poner 2 no permite comprar 2 unidades con los primeros US$ 100.</p>
              </div>
            </div>

            <div class="column is-6">
              <div class="field" style="margin-top: 1.8rem;">
                <input
                  id="modal-active-switch"
                  type="checkbox"
                  class="switch is-rounded is-success"
                  v-model="form.active"
                />
                <label for="modal-active-switch">
                  <span class="has-text-weight-semibold">
                    {{ form.active ? 'Promoción Activa' : 'Promoción Inactiva' }}
                  </span>
                </label>
                <p class="help">Activa: visible en la tienda. Inactiva: oculta.</p>
              </div>
            </div>
          </div>

          <article class="message is-info is-small" style="margin-top: 1rem;">
            <div class="message-body">
              <strong>Regla de negocio:</strong> El usuario acumula sus compras aprobadas de la quincena + los productos regulares de su carrito. Cada tramo de US$ 100 habilita como máximo 1 unidad de una misma promoción, hasta alcanzar el máximo configurado por socio (el límite se reinicia en cada cierre quincenal).
            </div>
          </article>
        </section>

        <footer class="modal-card-foot" style="justify-content: flex-end;">
          <button class="button" @click="closeModal" :disabled="saving">Cancelar</button>
          <button class="button is-primary" :class="{ 'is-loading': saving }" @click="savePromotion">
            <span class="icon"><i class="fas fa-check"></i></span>
            <span>{{ isEditing ? 'Guardar Cambios' : 'Crear Promoción' }}</span>
          </button>
        </footer>
      </div>
    </div>
  </Layout>
</template>

<script>
import Layout from '@/views/Layout'
import ProductImageInput from '@/components/ProductImageInput'
import api from '@/api'

export default {
  name: 'StorePromotions',
  components: {
    Layout,
    ProductImageInput,
  },
  data() {
    return {
      loading: true,
      saving: false,
      savingSettings: false,
      allowOneEachPer100: false,
      promotions: [],
      showModal: false,
      isEditing: false,
      currentId: null,
      form: {
        name: '',
        img: '',
        price: 0,
        val: 0,
        units_per_100: 1,
        active: true,
      },
    }
  },
  created() {
    this.fetchPromotions()
  },
  methods: {
    formatMoney(val) {
      const num = Number(val)
      return isNaN(num) ? '0.00' : num.toFixed(2)
    },
    async fetchPromotions() {
      this.loading = true
      try {
        const { data } = await api.storePromotions.GET()
        if (data && data.data && data.data.promotions) {
          this.promotions = data.data.promotions
        } else if (data && data.promotions) {
          this.promotions = data.promotions
        } else {
          this.promotions = []
        }
        const settings = (data && data.data && data.data.settings) || (data && data.settings) || {}
        this.allowOneEachPer100 = Boolean(settings.allow_one_each_per_100)
      } catch (err) {
        console.error('Error al cargar promociones:', err)
        this.$toast.error('Error', 'No se pudieron cargar las promociones')
      } finally {
        this.loading = false
      }
    },
    async toggleMode() {
      const prev = !this.allowOneEachPer100
      this.savingSettings = true
      try {
        const { data } = await api.storePromotions.POST({
          action: 'update_settings',
          allow_one_each_per_100: this.allowOneEachPer100,
        })
        if (data && data.error) {
          this.allowOneEachPer100 = prev
          this.$toast.error('Error', data.msg || 'No se pudo actualizar la configuración')
          return
        }
        this.$toast.success(
          'Configuración actualizada',
          this.allowOneEachPer100
            ? 'Ahora se permite una de cada promoción por cada US$ 100'
            : 'Ahora solo se permite una promoción en total por cada US$ 100'
        )
      } catch (err) {
        this.allowOneEachPer100 = prev
        this.$toast.error('Error', 'No se pudo actualizar la configuración')
      } finally {
        this.savingSettings = false
      }
    },
    openCreateModal() {
      this.isEditing = false
      this.currentId = null
      this.form = {
        name: '',
        img: '',
        price: 0,
        val: 0,
        units_per_100: 1,
        active: true,
      }
      this.showModal = true
    },
    openEditModal(promo) {
      this.isEditing = true
      this.currentId = promo.id
      this.form = {
        name: promo.name || '',
        img: promo.img || '',
        price: Number(promo.price) || 0,
        val: Number(promo.val) || 0,
        units_per_100: Number(promo.units_per_100) || 1,
        active: promo.active !== false,
      }
      this.showModal = true
    },
    closeModal() {
      if (this.saving) return
      this.showModal = false
    },
    async savePromotion() {
      if (!this.form.name || this.form.name.trim() === '') {
        this.$toast.warning('Validación', 'El nombre de la promoción es obligatorio')
        return
      }
      if (this.form.price === null || this.form.price === undefined || this.form.price < 0) {
        this.$toast.warning('Validación', 'El precio de venta debe ser mayor o igual a 0')
        return
      }
      if (this.form.val === null || this.form.val === undefined || this.form.val < 0) {
        this.$toast.warning('Validación', 'El valor a comisionar debe ser mayor o igual a 0')
        return
      }
      if (!this.form.units_per_100 || this.form.units_per_100 < 1) {
        this.$toast.warning('Validación', 'El máximo de compras por socio debe ser al menos 1')
        return
      }

      this.saving = true
      try {
        if (this.isEditing) {
          const { data } = await api.storePromotions.POST({
            action: 'edit',
            id: this.currentId,
            data: this.form,
          })
          if (data && data.error) {
            this.$toast.error('Error', data.msg || 'No se pudo actualizar la promoción')
            return
          }
          this.$toast.success('Éxito', 'Promoción actualizada correctamente')
        } else {
          const { data } = await api.storePromotions.POST({
            action: 'create',
            data: this.form,
          })
          if (data && data.error) {
            this.$toast.error('Error', data.msg || 'No se pudo crear la promoción')
            return
          }
          this.$toast.success('Éxito', 'Promoción creada correctamente')
        }
        this.closeModal()
        await this.fetchPromotions()
      } catch (err) {
        console.error('Error guardando promoción:', err)
        this.$toast.error('Error', 'Ocurrió un error al guardar la promoción')
      } finally {
        this.saving = false
      }
    },
    async toggleStatus(promo) {
      const original = promo.active
      promo.active = !original
      try {
        const { data } = await api.storePromotions.POST({
          action: 'toggle',
          id: promo.id,
          active: promo.active,
        })
        if (data && data.error) {
          promo.active = original
          this.$toast.error('Error', data.msg || 'No se pudo cambiar el estado')
          return
        }
        this.$toast.info(
          'Estado actualizado',
          `La promoción ahora está ${promo.active ? 'activa' : 'inactiva'}`
        )
      } catch (err) {
        promo.active = original
        this.$toast.error('Error', 'No se pudo actualizar el estado de la promoción')
      }
    },
    confirmDelete(promo) {
      this.$confirm.show({
        title: 'Eliminar Promoción',
        message: `¿Estás seguro de que deseas eliminar la promoción "${promo.name}"? Esta acción no se puede deshacer.`,
        type: 'danger',
        confirmText: 'Eliminar',
        onConfirm: async () => {
          try {
            const { data } = await api.storePromotions.POST({
              action: 'delete',
              id: promo.id,
            })
            if (data && data.error) {
              this.$toast.error('Error', data.msg || 'No se pudo eliminar la promoción')
              return
            }
            this.$toast.success('Éxito', 'Promoción eliminada')
            await this.fetchPromotions()
          } catch (err) {
            this.$toast.error('Error', 'Ocurrió un error al eliminar')
          }
        },
      })
    },
  },
}
</script>

<style scoped>
.store-promotions-section {
  padding: 1rem 0;
}
.table td, .table th {
  vertical-align: middle;
}
</style>

