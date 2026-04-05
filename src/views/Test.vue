<template>
  <v-container id="test" class="bg3">
    <v-select v-model="type" :items="leagues"></v-select>
    <v-select multiple clearable v-model="group" :items="playersByType"></v-select>
    <v-btn @click="updateGroups">Update</v-btn>
  </v-container>
</template>

<script>
import { playerRef, fs } from '@/db'

export default {
  name: 'Players',
  data: () => {
    return {
      group: [],
      type: 'mbWed',
      leagues: ['vegas', 'mbWed'],
      players: {}
    }
  },
  computed: {
    getTest() {
      return this.$store.getters.getTest
    },
    playersByType() {
      let p = []
      for (let key in this.players) {
        if (this.players[key].groups.includes(this.type)) p.push({ text: this.players[key].name, value: key })
      }
      return p
    },
  },
  methods: {  
    updateGroups() {
      let batch = fs.batch()
      this.group.forEach(key => {
        let update = {}
        update[this.type] = { group: this.group }
        batch.update(playerRef.doc(key) ,update)
      })
      batch.commit()
    }
  },
  async created() {
    let players = await playerRef.get()
    let k = {}
    players.forEach(p => {
      k[p.id] = p.data()
    })
    this.players = k
  }
}
</script>