<template>
  <v-card>
    <v-card-title>{{data.title}}</v-card-title>
    <v-divider class="my-2"></v-divider>
    <v-card-actions class="py-0">
      <v-row no-gutters justify="end">
        <v-btn text color="primary" class="mr-2" @click="closeSelector">continue</v-btn>
      </v-row>
    </v-card-actions>
    <v-divider class="my-2"></v-divider>
    <v-card-text>
      <div class="title">{{data.subtitle}}</div>
      <v-divider class="my-2"></v-divider>
      <div v-for="item in data.items" :key="itemText(item)">
        <div v-ripple="{ center: true, class: 'primary--text' }" class="px-4 d-flex justify-space-between" @click="selectItem(item)">
          <div class="my-2 subtitle-1" :class="{'primary--text': isSelected(item)}">{{itemText(item)}}</div>
          <div v-if="isSelected(item)" class="pt-3"><v-icon color="primary">mdi-check</v-icon></div>
        </div>
        <v-divider class="my-2"></v-divider>
      </div>
    </v-card-text> 
  </v-card>
</template>

<script>

export default {
  name: 'Selector',
  props: ['data'],
  data: () => {
    return {

    }
  },
  computed: {
    
  },
  methods: {
    isSelected(item) {
      let i = (item.text) ? item.value : item
      return (this.data.multiple) ? this.data.selected.includes(i) : i == this.data.selected
    },
    itemText(item) {
      return (item.text) ? item.text : item
    },
    selectItem(item) {
      this.$emit('clicked', item)
    },
    closeSelector() {
      this.$emit('closer')
    }
  }
}
</script>