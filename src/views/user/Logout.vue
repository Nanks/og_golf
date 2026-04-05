<template>
  <v-container fluid class="login pa-0 mt-4 bg">
    
  </v-container>
</template>

<script>


export default {
  name: 'Logout',
  data() {
    return {
    }
  },
  computed: {
    
  },
  methods: {
    
    cancelLogOut() {
      this.$router.go(-1)
    }
  }

}
</script>

<style>

</style>