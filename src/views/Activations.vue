<template>
  <Layout>
    <i class="load" v-if="loading"></i>

    <section v-if="!loading">
      <div class="notification" style="margin-bottom: 0">
        <div class="container">
          <strong>{{ title }}</strong
          >&nbsp;&nbsp;&nbsp;<a @click="download">Descargar Reporte</a>
          <div style="margin-top: 10px;">
            <div class="date-filter-container">
              <input
                class="input"
                placeholder="Buscar por nombre, cédula o teléfono"
                v-model="search"
                @input="input"
                style="width: 250px;"
              />
              <input
                type="date"
                class="date-input"
                v-model="startDate"
                @change="applyDateFilter"
                style="width: 150px;"
                title="Fecha de inicio"
              />
              <span style="color: #666;">hasta</span>
              <input
                type="date"
                class="date-input"
                v-model="endDate"
                @change="applyDateFilter"
                style="width: 150px;"
                title="Fecha de fin"
              />
              <button 
                @click="clearDateFilter" 
                class="clear-filter-btn"
                title="Limpiar filtros de fecha"
              >
                <i class="fa-solid fa-times"></i>
              </button>
            </div>
            <small style="color: #666; margin-top: 5px; display: block;">
              💡 Con {{ totalItems }} registros, use la búsqueda o filtros de fecha para encontrar resultados específicos
              <span v-if="startDate || endDate" style="color: #007bff; font-weight: bold;">
                📅 Filtros de fecha activos
              </span>
            </small>
          </div>
        </div>
      </div>

      <div class="container">
        <!-- Totales de todo lo filtrado (búsqueda y fechas), no solo de esta página -->
        <div class="act-totals">
          <div class="act-total">
            <small>Precio total</small>
            <b>$ {{ fmt2(totals.price) }}</b>
            <span>{{ totalItems }} activaciones · aprobadas: $ {{ fmt2(totals.approvedPrice) }}</span>
          </div>
          <div class="act-total">
            <small>Puntos</small>
            <b>{{ fmt2(totals.points) }}</b>
            <span>aprobadas: {{ fmt2(totals.approvedPoints) }}</span>
          </div>
        </div>

        <div class="table-container">
          <table class="table">
            <thead>
              <tr>
                <th>#</th>
                <!-- <th>
                  <p style="display: flex">
                    Fecha <input class="input" style="margin-left: 6px;" placeholder="buscar" v-model="search" @input="input">
                  </p>
                </th> -->
                <th>Fecha</th>
                <th>Usuario</th>
                <th>Oficina</th>
                <th>Products</th>
                <th>Precio Total</th>
                <th>Puntos</th>
                <th>Medio de Pago</th>
                <th>Vouchers</th>
                <th>Saldo</th>
                <th>Estado</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="(activation, i) in activations"
                v-show="activation.visible"
              >
                <th>{{ totalItems - (currentPage - 1) * itemsPerPage - i }}</th>
                <td>{{ activation.date | date }}</td>
                <td>
                  {{ activation.name }} {{ activation.lastName }} <br />
                  <a>cédula: {{ activation.dni }}</a> <br />
                  tel: {{ activation.phone }}
                </td>
                <td>{{ activation.office }}</td>
                <td>
                  <!-- <div> -->
                  <!-- <table>
                      <tr v-for="product in activation.products" v-if="product.quantity != 0">
                        <td style="padding: 0">{{ product.name }}</td>
                        <td style="padding: 0">&nbsp; {{ product.quantity }}</td>
                      </tr>
                    </table> -->
                  <!-- <span style="width: 136px; display: inline-block;">{{ product.name }}</span> &nbsp;
                    <span>{{ product.quantity }}</span> -->
                  <!-- </div> -->

                  <div
                    v-for="product in activation.products"
                    v-if="product.total"
                  >
                    {{ product.total }} {{ product.name }}
                    <span v-if="product.is_promo" class="tag is-primary is-light is-rounded" style="font-size: 10px; margin-left: 4px; padding: 0 6px; height: 18px;">
                      Promoción
                    </span>
                  </div>
                </td>
                <td>
                  $ {{ parseFloat(activation.price).toFixed(2) }} <br />
                  <a
                    :href="`${INVOICE_ROOT}?id=${activation.id}`"
                    target="_blank"
                    style="color: gray"
                    v-if="activation.status == 'approved'"
                    >boleta</a
                  >
                </td>
                <td>
                  {{ parseFloat(activation.points).toFixed(2) }}
                  <!-- <input v-model="activation.points" @change="change(activation)" style="width: 50px;"> -->
                </td>
                <td style="min-width: 200px">
                  <span v-if="activation.pay_method == 'cash'">Efectivo</span>
                  <span v-if="activation.pay_method == 'card'">Tarjeta</span>
                  <div v-if="activation.pay_method == 'bank'">
                    <span>Banco</span> <br />
                    <small>Nombre: {{ activation.bank }}</small> <br />
                    <small>Fecha: {{ activation.voucher_date }}</small>
                  </div>
                </td>
                <td>
                  <!-- Cada voucher con su propio código de operación -->
                  <div class="vouchers">
                    <div class="voucher-item" v-if="activation.voucher || activation.voucher_number">
                      <small class="voucher-tag" v-if="activation.voucher2">Voucher 1</small>
                      <a v-if="activation.voucher" :href="activation.voucher" target="_blank" title="Voucher 1">
                        <img :src="activation.voucher" />
                      </a>
                      <small v-if="activation.voucher_number">Cód. op.: <b>{{ activation.voucher_number }}</b></small>
                    </div>
                    <div class="voucher-item" v-if="activation.voucher2">
                      <small class="voucher-tag">Voucher 2</small>
                      <a :href="activation.voucher2" target="_blank" title="Voucher 2">
                        <img :src="activation.voucher2" />
                      </a>
                      <small v-if="activation.voucher_number2">Cód. op.: <b>{{ activation.voucher_number2 }}</b></small>
                    </div>
                  </div>
                  <span v-if="!activation.editing">
                    <button @click="editVoucher(activation)">Editar</button>
                  </span>
                  <input
                    v-if="activation.editing"
                    v-model="activation.newVoucher"
                    placeholder="Nueva URL del voucher"
                  />
                  <button
                    v-if="activation.editing"
                    @click="saveVoucher(activation)"
                  >
                    Guardar
                  </button>
                </td>
                <td>
                  <div v-if="activation.amounts">
                    <small>no disponible: S/{{ activation.amounts[0] }}</small>
                    <br />
                    <small
                      >disponible: S/{{
                        Number(activation.amounts[1]).toFixed(2)
                      }}</small
                    >
                    <br />
                    <small
                      >cobrar: S/{{
                        Number(activation.amounts[2]).toFixed(2)
                      }}</small
                    >
                    <br />
                  </div>
                </td>
                <td>
                  <!-- <span class="has-text-success" v-if="activation.status == 'approved'">
                    {{ activation.status | status }}
                  </span> -->

                  <span
                    class="has-text-success"
                    v-if="activation.status == 'approved'"
                  >
                    {{ activation.status | status }}
                  </span>
                  <span
                    class="has-text-danger"
                    v-if="activation.status == 'rejected'"
                  >
                    {{ activation.status | status }}
                  </span>

                  <i class="load" v-if="activation.sending"></i>

                  <!-- <div class="buttons" v-if="activation.status == 'pending' && !activation.sending">
                    <button class="button is-primary" @click="approve(activation)">Confirmar</button>
                  </div> -->

                  <div
                    class="buttons"
                    v-if="activation.status == 'pending' && !activation.sending"
                  >
                    <button
                      class="button is-primary"
                      @click="approve(activation)"
                    >
                      Aprobar
                    </button>
                    <button
                      class="button is-danger"
                      @click="reject(activation)"
                    >
                      Rechazar
                    </button>
                  </div>

                  <br />
                  <label style="cursor: pointer">
                    <small style="color: gray">entregado: </small>

                    <i
                      class="fa-regular fa-square"
                      style="color: gray"
                      v-if="!activation.delivered"
                      @click="check(activation)"
                    ></i>

                    <i
                      class="fa-regular fa-square-check"
                      style="color: gray"
                      v-if="activation.delivered"
                      @click="uncheck(activation)"
                    ></i>
                  </label>
                </td>
                <td
                  v-if="activation.status == 'approved' && !activation.closed"
                >
                  <i
                    class="fa-solid fa-xmark"
                    style="color: #ccc; cursor: pointer; margin-right: 8px"
                    @click="revert(activation)"
                  ></i>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="pagination" v-if="!loading">
          <button
            @click="goToFirstPage"
            :disabled="currentPage === 1"
            class="pagination-button"
            title="Ir a la primera página"
          >
            <i class="fa-solid fa-angle-double-left"></i>
          </button>
          <button
            @click="previousPage"
            :disabled="currentPage === 1"
            class="pagination-button"
          >
            Anterior
          </button>
          <span class="pagination-info"
            >Página {{ currentPage }} de {{ totalPages }}</span
          >
          <input
            type="number"
            v-model="pageInput"
            @keyup.enter="goToPage"
            min="1"
            :max="Math.min(totalPages, 50)"
            class="pagination-input"
            title="Máximo página 50"
          />
          <button @click="goToPage" class="pagination-button">Ir</button>
          <button
            @click="nextPage"
            :disabled="currentPage === totalPages || currentPage >= 50"
            class="pagination-button"
          >
            Siguiente
          </button>
          <button
            @click="goToLastPage"
            :disabled="currentPage === totalPages || totalPages > 50"
            class="pagination-button"
            title="Ir a la última página (máximo 50)"
          >
            <i class="fa-solid fa-angle-double-right"></i>
          </button>
        </div>
        <button
          v-if="showScrollToTop"
          @click="scrollToTop"
          class="scroll-to-top"
        >
          <i class="fa-solid fa-arrow-up"></i>
        </button>
      </div>
    </section>
  </Layout>
</template>

<script>
import Layout from "@/views/Layout";
import api from "@/api";

const INVOICE_ROOT = process.env.VUE_APP_INVOICE_ROOT;
console.log({ INVOICE_ROOT });

export default {
  components: { Layout },
  data() {
    return {
      activations: [],
      loading: true,
      title: null,
      search: null,
      startDate: null,
      endDate: null,
      totals: { price: 0, points: 0, approvedPrice: 0, approvedPoints: 0 },
      INVOICE_ROOT,
      currentPage: 1,
      itemsPerPage: 100,
      totalItems: 0,
      totalPages: 0,
      showScrollToTop: false,
      pageInput: 1,
      searchTimeout: null,
      accounts: [],
    };
  },
  computed: {
    account() {
      return this.$store.state.account;
    },
  },
  filters: {
    status(val) {
      if (val == "approved") return "Aprobada";
      if (val == "pending") return "Pendiente";
      if (val == "rejected") return "Rechazada";
    },
    date(val) {
      return new Date(val).toLocaleDateString();
      // return new Date(val).toLocaleString()
    },
  },
  created() {
    const account = JSON.parse(localStorage.getItem("session"));

    this.$store.commit("SET_ACCOUNT", account);

    this.GET(this.$route.params.filter);
  },
  mounted() {
    window.addEventListener("scroll", this.handleScroll);
  },
  beforeDestroy() {
    window.removeEventListener("scroll", this.handleScroll);
  },
  methods: {
    fmt2(v) {
      return (Number(v) || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    },
    async GET(filter) {
      console.log(
        "Sending request with page:",
        this.currentPage,
        "Type:",
        typeof this.currentPage
      );
      
      try {
        const data2 = await api.offices.GET();
        this.accounts = data2.data?.offices || [];

        const { data } = await api.activations.GET({
          filter,
          account: this.account.id,
          page: this.currentPage,
          limit: this.itemsPerPage,
          search: this.search || undefined,
          startDate: this.startDate || undefined,
          endDate: this.endDate || undefined,
        });
        
        if (data.error) {
          if (data.msg == "invalid filter") {
            this.$router.push("activations/all");
            this.loading = false;
            return;
          }
          throw new Error(data.msg || 'Error en la respuesta del servidor');
        }

        // Procesar datos - validar que activations existe y es un array
        if (!data.activations) {
          this.activations = [];
        } else if (!Array.isArray(data.activations)) {
          this.activations = [];
        } else {
          this.activations = data.activations.map((i) => ({
            ...i,
            sending: false,
            visible: true,
            editing: false,
            newVoucher: "",
          }));
        }

        this.totalItems = data.total || 0;
        this.totals = { price: 0, points: 0, approvedPrice: 0, approvedPoints: 0, ...(data.totals || {}) };
        this.totalPages = data.totalPages || 0;
        
        // Validar que la página actual esté dentro del rango
        if (this.currentPage > this.totalPages && this.totalPages > 0) {
          this.currentPage = this.totalPages;
        }
        
        this.pageInput = this.currentPage; // Sincronizar el input con la página actual

        this.activations.forEach((activation) => {
          const office = this.accounts.find((x) => x.id == activation.office);
          activation.office = office ? office.name : "";
        });

        this.activations.sort((a, b) => new Date(b.date) - new Date(a.date));

        this.title =
          filter === "all" ? "Todas las Activaciones" : "Activaciones Pendientes";
        
      } catch (error) {
        console.error('Error en GET:', error);
        
        // Mostrar mensaje específico para páginas muy altas
        if (error.response && error.response.status === 500) {
          const errorMsg = error.response.data?.msg || 'Error del servidor';
          console.error('Server error message:', errorMsg);
          
          if (errorMsg.includes('Página demasiado alta')) {
            this.$toast.error('Error', 'La página solicitada es demasiado alta. Use la búsqueda para encontrar resultados específicos.');
            this.currentPage = 1;
            this.pageInput = 1;
          } else if (errorMsg.includes('consulta es demasiado grande') || errorMsg.includes('Error de ordenamiento')) {
            this.$toast.error('Error', 'La consulta es demasiado grande. Use la búsqueda para encontrar resultados específicos.');
            this.currentPage = 1;
            this.pageInput = 1;
          } else {
            this.$toast.error('Error', `Error del servidor: ${errorMsg}`);
          }
        } else {
          this.$toast.error('Error', error.message || 'Error al cargar las activaciones');
        }
        
        this.activations = [];
        this.totalItems = 0;
        this.totalPages = 0;
      } finally {
        this.loading = false;
      }
    },
    async changePage(page) {
      console.log("Changing to page:", page, "Type:", typeof page);
      if (page >= 1 && page <= this.totalPages) {
        this.currentPage = page;
        this.pageInput = page; // Actualizar también el input
        await this.GET(this.$route.params.filter);
      }
    },
    async nextPage() {
      await this.changePage(this.currentPage + 1);
    },
    async previousPage() {
      await this.changePage(this.currentPage - 1);
    },
    
    async goToFirstPage() {
      await this.changePage(1);
    },
    
    async goToLastPage() {
      const maxPage = Math.min(this.totalPages, 50);
      await this.changePage(maxPage);
    },

    async approve(activation) {
      this.$confirm.show({
        title: 'Confirmar Activación',
        message: '¿Desea confirmar esta activación?',
        type: 'info',
        confirmText: 'Confirmar',
        onConfirm: async () => {
          await this.performApprove(activation);
        }
      });
    },
    async performApprove(activation) {
      activation.sending = true;

      try {
        const { data } = await api.activations.POST({
          action: "approve",
          id: activation.id,
        });

        // error
        if (data.error && data.msg == "already approved") {
          activation.status = "approved";
          this.$toast.info('Información', 'La activación ya estaba aprobada');
          await this.GET(this.$route.params.filter);
          return;
        }
        if (data.error && data.msg == "already rejected") {
          activation.status = "rejected";
          this.$toast.warning('Advertencia', 'La activación ya estaba rechazada');
          await this.GET(this.$route.params.filter);
          return;
        }
        if (data.error) {
          this.$toast.error('Error', data.msg || 'Error al aprobar la activación');
          return;
        }

        // success
        activation.status = "approved";
        this.$toast.success('Éxito', 'Activación confirmada correctamente');
        // Recargar los datos para reflejar los cambios
        await this.GET(this.$route.params.filter);
      } catch (error) {
        console.error('Error al aprobar:', error);
        this.$toast.error('Error', error.message || 'Error al aprobar la activación');
      } finally {
        activation.sending = false;
      }
    },
    async reject(activation) {
      this.$confirm.show({
        title: 'Rechazar Activación',
        message: '¿Desea rechazar esta activación?',
        type: 'danger',
        confirmText: 'Rechazar',
        onConfirm: async () => {
          await this.performReject(activation);
        }
      });
    },
    async performReject(activation) {
      activation.sending = true;

      try {
        const { data } = await api.activations.POST({
          action: "reject",
          id: activation.id,
        });

        // error
        if (data.error && data.msg == "already approved") {
          activation.status = "approved";
          this.$toast.info('Información', 'La activación ya estaba aprobada');
          await this.GET(this.$route.params.filter);
          return;
        }
        if (data.error && data.msg == "already rejected") {
          activation.status = "rejected";
          this.$toast.warning('Advertencia', 'La activación ya estaba rechazada');
          await this.GET(this.$route.params.filter);
          return;
        }
        if (data.error) {
          this.$toast.error('Error', data.msg || 'Error al rechazar la activación');
          return;
        }

        // success
        activation.status = "rejected";
        this.$toast.success('Éxito', 'Activación rechazada correctamente');
        // Recargar los datos para reflejar los cambios
        await this.GET(this.$route.params.filter);
      } catch (error) {
        console.error('Error al rechazar:', error);
        this.$toast.error('Error', error.message || 'Error al rechazar la activación');
      } finally {
        activation.sending = false;
      }
    },
    input() {
      if (this.searchTimeout) {
        clearTimeout(this.searchTimeout);
      }

      this.searchTimeout = setTimeout(async () => {
        this.currentPage = 1;
        this.pageInput = 1; // Resetear también el input
        await this.GET(this.$route.params.filter);
      }, 1500);
    },

    async applyDateFilter() {
      this.currentPage = 1;
      this.pageInput = 1;
      await this.GET(this.$route.params.filter);
    },

    clearDateFilter() {
      this.startDate = null;
      this.endDate = null;
      this.currentPage = 1;
      this.pageInput = 1;
      this.GET(this.$route.params.filter);
    },

    async check(activation) {
      this.$confirm.show({
        title: 'Marcar como Entregado',
        message: '¿Seguro que desea marcar como entregado?',
        details: 'Esta acción no se puede revertir',
        type: 'warning',
        confirmText: 'Marcar Entregado',
        onConfirm: async () => {
          activation.delivered = true;

          try {
            const { data } = await api.activations.POST({
              action: "check",
              id: activation.id,
            });
            
            if (data.error) {
              this.$toast.error('Error', data.msg || 'Error al marcar como entregado');
              activation.delivered = false;
            } else {
              this.$toast.success('Éxito', 'Activación marcada como entregada');
              // Recargar los datos para reflejar los cambios
              await this.GET(this.$route.params.filter);
            }
          } catch (error) {
            console.error('Error al marcar como entregado:', error);
            this.$toast.error('Error', error.message || 'Error al marcar como entregado');
            activation.delivered = false;
          }
        }
      });
    },
    async uncheck(activation) {
      if (activation.delivered) return;
      activation.delivered = false;

      try {
        const { data } = await api.activations.POST({
          action: "uncheck",
          id: activation.id,
        });
        
        if (data.error) {
          this.$toast.error('Error', data.msg || 'Error al desmarcar');
          activation.delivered = true;
        } else {
          this.$toast.success('Éxito', 'Estado actualizado');
          // Recargar los datos para reflejar los cambios
          await this.GET(this.$route.params.filter);
        }
      } catch (error) {
        console.error('Error al desmarcar:', error);
        this.$toast.error('Error', error.message || 'Error al desmarcar');
        activation.delivered = true;
      }
    },

    async revert(activation) {
      this.$confirm.show({
        title: 'Revertir Activación',
        message: '¿Desea revertir esta activación?',
        details: 'Esta acción revertirá el estado de la activación',
        type: 'danger',
        confirmText: 'Revertir',
        onConfirm: async () => {
          await this.performRevert(activation);
        }
      });
    },
    async performRevert(activation) {
      try {
        const { data } = await api.activations.POST({
          action: "revert",
          id: activation.id,
        });
        
        if (data.error) {
          this.$toast.error('Error', data.msg || 'Error al revertir la activación');
        } else {
          this.$toast.success('Éxito', 'Activación revertida correctamente');
          // Recargar los datos en lugar de recargar toda la página
          await this.GET(this.$route.params.filter);
        }
      } catch (error) {
        console.error('Error al revertir:', error);
        this.$toast.error('Error', error.message || 'Error al revertir la activación');
      }
    },



    // async change(activation) {
    //   const { data } = await api.activations.POST({ action: 'change', id: activation.id,
    //                                                                   points: activation.points })
    // },

    download() {
      // Crear nombre de archivo con fechas si están filtradas
      let filename = "Activaciones";
      if (this.startDate || this.endDate) {
        if (this.startDate && this.endDate) {
          filename += `_${this.startDate}_a_${this.endDate}`;
        } else if (this.startDate) {
          filename += `_desde_${this.startDate}`;
        } else if (this.endDate) {
          filename += `_hasta_${this.endDate}`;
        }
      }
      filename += ".xlsx";
      
      let data_xls = [];

      this.activations.forEach((a) => {
        let disponible = 0,
          no_disponible = 0;

        if (a.amounts) {
          no_disponible = a.amounts[0];
          disponible = a.amounts[1];
        }

        let cash = disponible + no_disponible;

        let pay = 0;

        if (a.amounts) {
          pay = a.amounts[2];
        } else {
          pay = a.price;
        }

        let efectivo = 0,
          banco = 0,
          tarjeta = 0;

        if (a.pay_method == "card") tarjeta = pay;
        if (!a.pay_method) efectivo = pay;
        if (a.pay_method == "cash") efectivo = pay;
        if (a.pay_method == "bank") banco = pay;

        for (let p of a.products) {
          if (p.total) {
            data_xls.push({
              ID: a.id,

              "USUARIO (NO. DE CÉDULA)": a.dni,
              "NOMBRES COMPLETOS": a.name + " " + a.lastName,
              "FECHA DE ACTIVACIÓN": new Date(a.date).toLocaleDateString(),

              // 'PLAN': a.plan.name,
              "VALOR DE LA COMPRA": a.price,

              KASH: cash,
              "SALDO DISPONIBLE DE CASH": disponible,
              "SALDO NO DISPONIBLE DE CASH": no_disponible,

              EFECTIVO: efectivo,
              BANCO: banco,
              TARJETA: tarjeta,
              "NOMBRE BANCO": a.bank,
              "FECHA VOUCHER ": a.voucher_date
                ? new Date(a.voucher_date).toLocaleDateString()
                : "",
              "NUMERO DE VOUCHER ": a.voucher_number,
              VOUCHER: a.voucher,
              "NUMERO DE VOUCHER 2": a.voucher_number2 || "",
              "VOUCHER 2": a.voucher2 || "",

              "TOTAL APORTE": cash + pay,

              PRODUCTO: p.name,
              PRECIO: p.price,
              // 'POINTS': p.points,

              ESTATUS: a.status,
              OFICINA: a.office,
              "ENTRAGA DE PRODUCTOS": a.delivered ? "Entregado" : "Pendiente",
            });
          }
        }
      });

      var ws = XLSX.utils.json_to_sheet(data_xls);
      var wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Activaciones");
      XLSX.writeFile(wb, filename);
    },

    editVoucher(activation) {
      console.log("Editando voucher para:", activation);
      activation.editing = true;
      activation.newVoucher = activation.voucher; // Prellenar el input con la URL actual
    },

    async saveVoucher(activation) {
      if (!activation.newVoucher) return; // Validar que haya una nueva URL

      const { data } = await api.activations.POST({
        action: "updateVoucher",
        id: activation.id,
        voucher: activation.newVoucher,
      });

      if (!data.error) {
        activation.voucher = activation.newVoucher; // Actualizar la URL en la vista
        activation.editing = false; // Cerrar el input
      } else {
        alert("Error al actualizar el voucher");
      }
    },
    handleScroll() {
      this.showScrollToTop = window.scrollY >= document.body.offsetHeight / 2;
    },
    scrollToTop() {
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    async goToPage() {
      const page = Math.max(1, Math.min(this.pageInput, this.totalPages)); // Asegurarse de que la página esté dentro del rango
      
      // Validar que la página no sea demasiado alta
      const MAX_SAFE_PAGE = 50; // Página máxima segura (con 100 por página = 5,000 registros)
      if (page > MAX_SAFE_PAGE) {
        alert(`No se puede ir a la página ${page}. La página máxima segura es ${MAX_SAFE_PAGE}. Use la búsqueda para encontrar resultados específicos.`);
        this.pageInput = this.currentPage;
        return;
      }
      
      if (page !== this.currentPage) {
        this.currentPage = page;
        try {
          await this.GET(this.$route.params.filter);
        } catch (error) {
          console.error('Error al cambiar de página:', error);
          // Si hay error, volver a la página anterior
          this.currentPage = Math.max(1, this.currentPage - 1);
          this.pageInput = this.currentPage;
          alert('Error al cargar la página. Por favor, use la búsqueda para encontrar resultados específicos.');
        }
      }
    },
  },
};
</script>

<style>
.act-totals {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  margin: 16px 0;
}
.act-total {
  background: #fff;
  border-radius: 12px;
  padding: 16px 20px;
  box-shadow: 0 2px 8px #0000000f;
  border-left: 5px solid #764ba2;
}
.act-total small {
  display: block;
  color: #666;
  font-weight: 600;
}
.act-total b {
  display: block;
  font-size: 26px;
  color: #4b2a7a;
  margin: 2px 0;
}
.act-total span {
  color: #888;
  font-size: 12px;
}
@media (max-width: 600px) {
  .act-totals {
    grid-template-columns: 1fr;
  }
}
.vouchers {
  display: flex;
  gap: 10px;
  align-items: flex-start;
}
.voucher-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  min-width: 80px;
}
.voucher-item img {
  max-height: 80px;
  max-width: 80px;
}
.voucher-tag {
  font-weight: 700;
}
.scroll-to-top {
  position: fixed;
  bottom: 20px;
  right: 20px;
  display: inline-block;
  padding: 10px;
  background-color: #007bff;
  color: white;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  z-index: 1000;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.3);
}
.scroll-to-top:hover {
  background-color: #0056b3;
}
.scroll-to-top i {
  font-size: 20px;
}

.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 20px 0;
}

.pagination-button {
  background-color: #007bff;
  color: white;
  border: none;
  border-radius: 5px;
  padding: 10px 15px;
  margin: 0 5px;
  cursor: pointer;
  transition: background-color 0.3s;
}

.pagination-button:disabled {
  background-color: #ccc;
  cursor: not-allowed;
}

.pagination-button:hover:not(:disabled) {
  background-color: #0056b3;
}

.pagination-info {
  margin: 0 10px;
  font-weight: bold;
}

.pagination-input {
  width: 50px;
  padding: 5px;
  border: 1px solid #ccc;
  border-radius: 5px;
  margin: 0 5px;
  text-align: center;
}

.date-filter-container {
  display: flex;
  gap: 10px;
  align-items: center;
  flex-wrap: wrap;
  margin-top: 10px;
}

.date-input {
  border: 1px solid #ddd;
  border-radius: 4px;
  padding: 8px;
  font-size: 14px;
}

.date-input:focus {
  border-color: #007bff;
  outline: none;
  box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.25);
}

.clear-filter-btn {
  background-color: #6c757d;
  color: white;
  border: none;
  border-radius: 4px;
  padding: 8px 12px;
  cursor: pointer;
  transition: background-color 0.3s;
}

.clear-filter-btn:hover {
  background-color: #5a6268;
}
</style>
