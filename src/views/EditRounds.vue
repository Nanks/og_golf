<template>
  <v-container>
    <v-list>
      <v-list-item v-for="round in rounds" :key="round.key">
        {{round.data.name}}
        {{round.data.scores}}
        {{round.front}} {{round.back}} {{round.total}}
      </v-list-item>
    </v-list>
  </v-container>
</template>

<script>
import { mixin } from '@/js/mixin'

export default {
  mixins: [mixin],
  data() {
    return {
      rounds: []
    }
  },
  computed: {
    
  },
  methods: {

  },
  created() {

  }
}
</script>