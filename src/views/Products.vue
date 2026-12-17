<template>
  <Layout>
    <i class="load" v-if="loading"></i>

    <section v-if="!loading">
      <div class="notification" style="margin-bottom: 0">
        <div class="container">
          <strong>Productos</strong>
        </div>
      </div>

      <div class="container">
        <div class="table-container">
          <table class="table">
            <thead>
              <tr>
                <th>#</th>
                <!-- <th>id</th> -->
                <th>Nombre</th>
                <th>Imagen</th>
                <th>Categoría</th>
                <th>Descripción</th>
                <th>Precios Compra</th>
                <th>Precios Afiliación</th>
                <th>Precio Público</th>
                <th>% Descuento</th>
                <th>Precios Descuento</th>
                <th>Valor a Comisionar</th>
                <th>Valor Descuento</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(product, i) in products">
                <th>{{ i + 1 }}</th>
                <!-- <td>{{ product.id }}</td> -->
                <td>
                  <span v-if="!product.edit">{{ product.name }}</span>

                  <input
                    class="input"
                    placeholder="Nombre"
                    style="max-width: 220px"
                    v-model="product._name"
                    v-if="product.edit"
                  />
                </td>
                <td>
                  <template v-if="!product.edit">
                    <img v-if="product.img" :src="product.img" class="prod-thumb" alt="" />
                    <span v-else class="prod-noimg">Sin imagen</span>
                  </template>
                  <ProductImageInput v-else v-model="product._img" />
                </td>
                <td>
                  <span v-if="!product.edit">{{ product.type }}</span>

                  <input
                    class="input"
                    placeholder="Categoría"
                    style="max-width: 220px"
                    v-model="product._type"
                    v-if="product.edit"
                  />
                </td>
                <td style="min-width: 240px">
                  <span v-if="!product.edit" class="prod-desc">{{ product.description }}</span>

                  <textarea
                    class="textarea"
                    rows="4"
                    maxlength="500"
                    placeholder="Descripción"
                    v-model="product._description"
                    v-if="product.edit"
                  ></textarea>
                </td>
                <td style="min-width: 250px">
                  <span v-if="!product.edit">{{ product.price }}</span>

                  <div v-if="product.edit">
                    PILOTO:
                    <input
                      class="input"
                      type="number"
                      style="max-width: 80px"
                      v-model.number="product._price[0]"
                    />
                    <br />
                    BÁSICO:
                    <input
                      class="input"
                      type="number"
                      style="max-width: 80px"
                      v-model.number="product._price[1]"
                    />
                    <br />
                    ESTÁNDAR:
                    <input
                      class="input"
                      type="number"
                      style="max-width: 80px"
                      v-model.number="product._price[2]"
                    />
                    <br />
                    PREMIUM:
                    <input
                      class="input"
                      type="number"
                      style="max-width: 80px"
                      v-model.number="product._price[3]"
                    />
                    <br />
                    ESTRELLA:
                    <input
                      class="input"
                      type="number"
                      style="max-width: 80px"
                      v-model.number="product._price[4]"
                    />
                    <br />
                    GOLD:
                    <input
                      class="input"
                      type="number"
                      style="max-width: 80px"
                      v-model.number="product._price[5]"
                    />
                  </div>
                </td>
                <td style="min-width: 250px">
                  <span v-if="!product.edit">{{ product.aff_price }}</span>

                  <div v-if="product.edit">
                    En Afiliación
                    <input type="checkbox" v-model="product.aff_price_check" />

                    <div v-if="product.aff_price_check">
                      PILOTO:
                      <input
                        class="input"
                        type="number"
                        style="max-width: 80px"
                        v-model.number="product._aff_price[0]"
                      />
                      <br />
                      BÁSICO:
                      <input
                        class="input"
                        type="number"
                        style="max-width: 80px"
                        v-model.number="product._aff_price[1]"
                      />
                      <br />
                      ESTÁNDAR:
                      <input
                        class="input"
                        type="number"
                        style="max-width: 80px"
                        v-model.number="product._aff_price[2]"
                      />
                      <br />
                      PREMIUM:
                      <input
                        class="input"
                        type="number"
                        style="max-width: 80px"
                        v-model.number="product._aff_price[3]"
                      />
                      <br />
                      ESTRELLA:
                      <input
                        class="input"
                        type="number"
                        style="max-width: 80px"
                        v-model.number="product._aff_price[4]"
                      />
                      <br />
                      GOLD:
                      <input
                        class="input"
                        type="number"
                        style="max-width: 80px"
                        v-model.number="product._aff_price[5]"
                      />
                    </div>
                  </div>
                </td>
                <td>
                  <span v-if="!product.edit">{{ product.public_price }}</span>

                  <input
                    class="input"
                    type="number"
                    min="0"
                    step="0.01"
                    style="width: 100px"
                    v-model="product._public_price"
                    @input="calcEdit(product)"
                    v-if="product.edit"
                  />
                </td>
                <td>
                  <span v-if="!product.edit">{{ product.desc_percent }}</span>

                  <input
                    class="input"
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    style="width: 90px"
                    v-model="product._desc_percent"
                    @input="calcEdit(product)"
                    v-if="product.edit"
                  />
                </td>
                <td style="min-width: 220px">
                  <span v-if="!product.edit">{{ product.desc_price }}</span>

                  <div v-if="product.edit">
                    Descuento
                    <input
                    type="checkbox"
                    v-model="product.desc_price_check"
                    @change="calcEdit(product)"
                  />

                    <div v-if="product.desc_price_check">
                      PILOTO:
                      <input
                        class="input"
                        type="number"
                        style="max-width: 80px"
                        v-model.number="product._desc_price[0]"
                      />
                      <br />
                      BÁSICO:
                      <input
                        class="input"
                        type="number"
                        style="max-width: 80px"
                        v-model.number="product._desc_price[1]"
                      />
                      <br />
                      ESTÁNDAR:
                      <input
                        class="input"
                        type="number"
                        style="max-width: 80px"
                        v-model.number="product._desc_price[2]"
                      />
                      <br />
                      PREMIUM:
                      <input
                        class="input"
                        type="number"
                        style="max-width: 80px"
                        v-model.number="product._desc_price[3]"
                      />
                      <br />
                      ESTRELLA:
                      <input
                        class="input"
                        type="number"
                        style="max-width: 80px"
                        v-model.number="product._desc_price[4]"
                      />
                      <br />
                      GOLD:
                      <input
                        class="input"
                        type="number"
                        style="max-width: 80px"
                        v-model.number="product._desc_price[5]"
                      />
                    </div>
                  </div>
                </td>
                <td>
                  <span v-if="!product.edit">{{ product.val }}</span>

                  <div v-if="product.edit">
                    A comisionar
                    <input type="checkbox" v-model="product.val_check" />

                    <div v-if="product.val_check">
                      <input
                        class="input"
                        type="number"
                        style="max-width: 80px"
                        v-model.number="product._val"
                      />
                    </div>
                  </div>
                </td>
                <td>
                  <span v-if="!product.edit">{{ product.val_desc }}</span>

                  <div v-if="product.edit">
                    Descuento
                    <input type="checkbox" v-model="product.val_desc_check" />

                    <div v-if="product.val_desc_check">
                      <input
                        class="input"
                        type="number"
                        style="max-width: 80px"
                        v-model.number="product._val_desc"
                      />
                    </div>
                  </div>
                </td>
                <td>
                  <button @click="deleteProduct(product)">Eliminar</button>
                  <br /><br />
                  <i
                    class="fa-regular fa-pen-to-square"
                    style="color: #ccc; cursor: pointer; margin-right: 8px"
                    v-if="!product.edit"
                    @click="edit(product)"
                  ></i>
                  <i
                    class="fa-solid fa-check"
                    style="color: #ccc; cursor: pointer; margin-right: 8px"
                    v-if="product.edit"
                    @click="save(product)"
                  ></i>
                  <i
                    class="fa-solid fa-xmark"
                    style="color: #ccc; cursor: pointer; margin-right: 8px"
                    v-if="product.edit"
                    @click="cancel(product)"
                  ></i>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <br />

      <div class="notification" style="margin-bottom: 0">
        <div class="container">
          <strong>Nuevo producto</strong>
        </div>
      </div>

      <div class="container">
        <div class="table-container">
          <table class="table">
            <thead>
              <tr>
                <th>#</th>
                <!-- <th>id</th> -->
                <th>Nombre</th>
                <th>Imagen</th>
                <th>Categoría</th>
                <th>Descripción</th>
                <th>Precios Compra</th>
                <th>Precios Afiliación</th>
                <th>Precio Público</th>
                <th>% Descuento</th>
                <th>Precios Descuento</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th>0</th>
                <td>
                  <input
                    class="input"
                    placeholder="Nombre"
                    style="max-width: 220px"
                    v-model="new_product.name"
                  />
                </td>
                <td>
                  <ProductImageInput v-model="new_product.img" />
                </td>
                <td>
                  <input
                    class="input"
                    placeholder="Categoría"
                    style="max-width: 220px"
                    v-model="new_product.type"
                  />
                </td>
                <td style="min-width: 240px">
                  <textarea
                    class="textarea"
                    rows="4"
                    maxlength="500"
                    placeholder="Descripción"
                    v-model="new_product.description"
                  ></textarea>
                </td>
                <td>
                  PILOTO:
                  <input
                    class="input"
                    type="number"
                    style="max-width: 80px"
                    v-model.number="new_product.price[0]"
                  />
                  <br />
                  BÁSICO:
                  <input
                    class="input"
                    type="number"
                    style="max-width: 80px"
                    v-model.number="new_product.price[1]"
                  />
                  <br />
                  ESTÁNDAR:
                  <input
                    class="input"
                    type="number"
                    style="max-width: 80px"
                    v-model.number="new_product.price[2]"
                  />
                  <br />
                  PREMIUM:
                  <input
                    class="input"
                    type="number"
                    style="max-width: 80px"
                    v-model.number="new_product.price[3]"
                  />
                  <br />
                  ESTRELLA:
                  <input
                    class="input"
                    type="number"
                    style="max-width: 80px"
                    v-model.number="new_product.price[4]"
                  />
                  <br />
                  GOLD:
                  <input
                    class="input"
                    type="number"
                    style="max-width: 80px"
                    v-model.number="new_product.price[5]"
                  />
                </td>
                <td>
                  En Afiliación
                  <input
                    type="checkbox"
                    v-model="new_product.aff_price_check"
                  />

                  <div v-if="new_product.aff_price_check">
                    PILOTO:
                    <input
                      class="input"
                      type="number"
                      style="max-width: 80px"
                      v-model.number="new_product.aff_price[0]"
                    />
                    <br />
                    BÁSICO:
                    <input
                      class="input"
                      type="number"
                      style="max-width: 80px"
                      v-model.number="new_product.aff_price[1]"
                    />
                    <br />
                    ESTÁNDAR:
                    <input
                      class="input"
                      type="number"
                      style="max-width: 80px"
                      v-model.number="new_product.aff_price[2]"
                    />
                    <br />
                    PREMIUM:
                    <input
                      class="input"
                      type="number"
                      style="max-width: 80px"
                      v-model.number="new_product.aff_price[3]"
                    />
                    <br />
                    ESTRELLA:
                    <input
                      class="input"
                      type="number"
                      style="max-width: 80px"
                      v-model.number="new_product.aff_price[4]"
                    />
                    <br />
                    GOLD:
                    <input
                      class="input"
                      type="number"
                      style="max-width: 80px"
                      v-model.number="new_product.aff_price[5]"
                    />
                  </div>
                </td>
                <td>
                  <input
                    class="input"
                    type="number"
                    min="0"
                    step="0.01"
                    style="width: 100px"
                    v-model="new_product.public_price"
                    @input="calcNew"
                  />
                </td>
                <td>
                  <input
                    class="input"
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    style="width: 90px"
                    v-model="new_product.desc_percent"
                    @input="calcNew"
                  />
                </td>
                <td style="min-width: 220px">
                  Descuento
                  <input
                    type="checkbox"
                    v-model="new_product.desc_price_check"
                    @change="calcNew"
                  />

                  <div v-if="new_product.desc_price_check">
                    PILOTO:
                    <input
                      class="input"
                      type="number"
                      style="max-width: 80px"
                      v-model.number="new_product.desc_price[0]"
                    />
                    <br />
                    BÁSICO:
                    <input
                      class="input"
                      type="number"
                      style="max-width: 80px"
                      v-model.number="new_product.desc_price[1]"
                    />
                    <br />
                    ESTÁNDAR:
                    <input
                      class="input"
                      type="number"
                      style="max-width: 80px"
                      v-model.number="new_product.desc_price[2]"
                    />
                    <br />
                    PREMIUM:
                    <input
                      class="input"
                      type="number"
                      style="max-width: 80px"
                      v-model.number="new_product.desc_price[3]"
                    />
                    <br />
                    ESTRELLA:
                    <input
                      class="input"
                      type="number"
                      style="max-width: 80px"
                      v-model.number="new_product.desc_price[4]"
                    />
                    <br />
                    GOLD:
                    <input
                      class="input"
                      type="number"
                      style="max-width: 80px"
                      v-model.number="new_product.desc_price[5]"
                    />
                  </div>
                </td>
                <td>
                  <button class="button is-primary" @click="add">
                    Aprobar
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <br />
    </section>
  </Layout>
</template>

<script>
import Layout from "@/views/Layout";
import api from "@/api";
import lib from "@/lib";
import ProductImageInput from "@/components/ProductImageInput";

export default {
  components: { Layout, ProductImageInput },
  data() {
    return {
      loading: false,
      products: [],
      new_product: {
        img: "",
        price: [],
        aff_price: [],
        description: "",
        public_price: "",
        desc_percent: "",
        desc_price_check: false,
        desc_price: [0, 0, 0, 0, 0, 0],
      },
    };
  },
  filters: {
    date(val) {
      return new Date(val).toLocaleDateString();
    },
  },
  created() {
    const account = JSON.parse(localStorage.getItem("session"));

    this.$store.commit("SET_ACCOUNT", account);

    this.GET();
  },

  methods: {
    async GET() {
      this.loading = true;

      // GET data
      const { data } = await api.products.GET();
      console.log({ data });

      this.loading = false;

      this.products = data.products;

      this.products = data.products.map((p) => ({
        ...p,
        sending: false,
        edit: false,
        _name: "",
        _type: "",
        _img: "",
        _description: "",
        _public_price: "",
        _desc_percent: "",
        _price: [0, 0, 0, 0, 0, 0],

        _aff_price: [0, 0, 0, 0, 0, 0],
        aff_price_check: p.aff_price ? true : false,

        _desc_price: [0, 0, 0, 0, 0, 0],
        desc_price_check: p.desc_price ? true : false,

        _val: 0,
        val_check: p.val ? true : false,

        _val_desc: 0,
        val_desc_check: p.val_desc ? true : false,
      }));
    },

    edit(product) {
      /*; console.log('edit: ', product)*/
      product.edit = true;

      product._name = product.name;
      product._type = product.type;
      product._img = product.img || "";
      product._description = product.description || "";
      product._public_price = product.public_price != null ? product.public_price : "";
      product._desc_percent = product.desc_percent != null ? product.desc_percent : "";

      product._price[0] = product.price[0];
      product._price[1] = product.price[1];
      product._price[2] = product.price[2];
      product._price[3] = product.price[3];
      product._price[4] = product.price[4];
      product._price[5] = product.price && product.price[5] !== undefined ? product.price[5] : 0;

      if (product.aff_price_check) {
        product._aff_price[0] = product.aff_price[0];
        product._aff_price[1] = product.aff_price[1];
        product._aff_price[2] = product.aff_price[2];
        product._aff_price[3] = product.aff_price[3];
        product._aff_price[4] = product.aff_price[4];
        product._aff_price[5] = product.aff_price && product.aff_price[5] !== undefined ? product.aff_price[5] : 0;
      }

      // Copia: editar no debe alterar lo guardado ni recalcularlo
      product.desc_price_check = product.desc_price ? true : false;
      product._desc_price = product.desc_price
        ? [0, 1, 2, 3, 4, 5].map((idx) => (product.desc_price[idx] !== undefined ? product.desc_price[idx] : 0))
        : [0, 0, 0, 0, 0, 0];

      if (product.val_check) {
        product._val = product.val;
      }

      if (product.val_desc_check) {
        product._val_desc = product.val_desc;
      }

      // if(!product._name)  product._name = product.name
      // if(!product._type)  product._type = product.type

      // if(!product._price[0]) product._price[0] = product.price[0]
      // if(!product._price[1]) product._price[1] = product.price[1]
      // if(!product._price[2]) product._price[2] = product.price[2]
      // if(!product._price[3]) product._price[3] = product.price[3]

      // if(product.aff_price_check) {
      //   if(!product._aff_price[0]) product._aff_price[0] = product.aff_price[0]
      //   if(!product._aff_price[1]) product._aff_price[1] = product.aff_price[1]
      //   if(!product._aff_price[2]) product._aff_price[2] = product.aff_price[2]
      //   if(!product._aff_price[3]) product._aff_price[3] = product.aff_price[3]
      // }

      // if(product.val_check) {
      //   if(!product._val) product._val = product.val
      // }
    },
    // Precios con descuento a partir del precio público y el porcentaje.
    // null si falta un dato o está fuera de rango (no se tocan las casillas).
    discountPrices(publicPrice, percent) {
      if (publicPrice === "" || percent === "") return null;
      const price = Number(publicPrice);
      const pct = Number(percent);
      if (!(price >= 0) || !(pct >= 0 && pct <= 100)) return null;
      const value = Math.round((price * (100 - pct)) + Number.EPSILON) / 100;
      return [value, value, value, value, value, value];
    },
    calcEdit(product) {
      if (!product.desc_price_check) return;
      const prices = this.discountPrices(product._public_price, product._desc_percent);
      if (prices) product._desc_price = prices;
    },
    calcNew() {
      if (!this.new_product.desc_price_check) return;
      const prices = this.discountPrices(
        this.new_product.public_price,
        this.new_product.desc_percent
      );
      if (prices) this.new_product.desc_price = prices;
    },
    async save(product) {
      const { data: resp } = await api.products.POST({
        action: "edit",
        id: product.id,
        data: {
          _name: product._name,
          _type: product._type,
          _img: product._img || "",
          _price: product._price,
          description: product._description,
          public_price: product._public_price,
          desc_percent: product._desc_percent,

          aff_price_check: product.aff_price_check,
          _aff_price: product._aff_price,

          desc_price_check: product.desc_price_check,
          _desc_price: product._desc_price,

          val_check: product.val_check,
          _val: product._val,

          val_desc_check: product.val_desc_check,
          _val_desc: product._val_desc,
        },
      });

      if (resp && resp.error) {
        alert(resp.msg || "No se pudo guardar el producto");
        return;
      }

      product.name = product._name;
      product.type = product._type;
      product.img = product._img || null;
      product.price = product._price;
      product.description = product._description.trim();
      product.public_price =
        product._public_price === "" ? null : Number(product._public_price);
      product.desc_percent =
        product._desc_percent === "" ? null : Number(product._desc_percent);

      if (product.aff_price_check) product.aff_price = product._aff_price;
      else product.aff_price = null;

      if (product.desc_price_check) product.desc_price = product._desc_price;
      else product.desc_price = null;

      if (product.val_check) product.val = product._val;
      else product.val = null;

      if (product.val_desc_check) product.val_desc = product._val_desc;
      else product.val_desc = null;

      product.edit = false;
    },
    cancel(product) {
      product.edit = false;
    },

    async add() {
      /*; console.log('save ...')*/

      const { name, type, price, aff_price_check, aff_price, img } =
        this.new_product;
      const { description, public_price, desc_percent, desc_price_check, desc_price } =
        this.new_product;
      // console.log({ name, type, price, aff_price_check, aff_price })

      // Validaciones
      if (!name || name.trim() === '') {
        alert('Por favor ingresa el nombre del producto');
        return;
      }

      if (!type || type.trim() === '') {
        alert('Por favor ingresa la categoría del producto');
        return;
      }

      if (!price || price.length === 0 || !price.some(p => p > 0)) {
        alert('Por favor ingresa al menos un precio de compra');
        return;
      }

      if (aff_price_check) {
        if (!aff_price || aff_price.length === 0 || !aff_price.some(p => p > 0)) {
          alert('Por favor completa los precios de afiliación o desmarca el checkbox "En Afiliación"');
          return;
        }
      }

      const { data: resp } = await api.products.POST({
        action: "add",
        data: {
          name,
          type,
          price,
          aff_price_check,
          aff_price,
          img: img || "",
          description,
          public_price,
          desc_percent,
          desc_price_check,
          desc_price,
        },
      });

      if (resp && resp.error) {
        alert(resp.msg || "No se pudo crear el producto");
        return;
      }

      location.reload();
    },
    deleteProduct(product) {
      this.$confirm.show({
        title: 'Eliminar Producto',
        message: '¿Estás seguro que deseas eliminar este producto?',
        details: 'Esta acción no se puede revertir',
        type: 'danger',
        confirmText: 'Eliminar',
        onConfirm: async () => {
          try {
            const { data } = await api.products.POST({
              action: "delete",
              id: product.id,
            });
            
            if (data.error) {
              this.$toast.error('Error', data.msg || 'Error al eliminar el producto');
            } else {
              this.$toast.success('Éxito', 'Producto eliminado correctamente');
              setTimeout(() => {
                location.reload();
              }, 1000);
            }
          } catch (error) {
            this.$toast.error('Error', 'Error al eliminar el producto');
          }
        }
      });
    },
  },
};
</script>

<style scoped>
.prod-thumb {
  width: 56px;
  height: 56px;
  object-fit: contain;
  border-radius: 6px;
  background: #fafafa;
}
.prod-desc {
  display: block;
  max-height: 90px;
  overflow: auto;
  white-space: pre-line;
  font-size: 12px;
}
.prod-noimg {
  font-size: 12px;
  color: #aaa;
}
</style>
