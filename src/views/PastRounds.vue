<template>
  <v-dialog v-model="dialog" fullscreen scrollable>
    <v-card>
      <!-- <v-card-title :class="{bfg: type == 'bfg', smss: type == 'smss', vegas: type == 'vegas', mbwed: type == 'mbWed'}" v-html="cardTitle"></v-card-title> -->
      <v-card-title :class="type" v-html="cardTitle"></v-card-title>
      <v-card-text>
        <v-row class="justify-end pa-4">
          <v-btn v-if="user.admin == 'super' || user.admin == type" text color="secondary" :to="'/edit-calendar/' + type">add</v-btn>
          <v-btn text color="primary" :to="'/menu/' + type">close</v-btn>
        </v-row>
        <div class="d-flex justify-space-around">
          <v-chip-group mandatory v-model="selectedYear">
            <v-chip v-for="y in years" :key="y" :value="y" active-class="primary--text" class="mx-4 title" @click="selectYear(y)">{{y}}</v-chip>
          </v-chip-group>
        </div>
        <template v-for="(d,i) in cal">
          <v-list-item v-if="d.year == selectedYear" :key="i" :to="'/leaders/past/' + type + '/' + d.year + '/' + d.iso">
            <v-list-item-avatar v-if="d.status">
              <v-icon>{{d.status}}</v-icon>
            </v-list-item-avatar>
            <v-list-item-content>
              <v-list-item-title>
                <div>{{d.iso}}</div>
                <div>{{d.course}} - {{d.tees}} Tees</div>
              </v-list-item-title>
              <v-list-item-subtitle>
                <div><span v-for="(game,i) in d.game" :key="i + game">{{game}}<span v-if="i < d.game.length - 1"> - </span></span></div>
                <div v-if="type == 'vegas'">Double Birdies: {{d.ddHole.toString()}}</div>
              </v-list-item-subtitle>
            </v-list-item-content>
            <v-list-item-action v-if="user.admin == 'super' || user.admin == type">
              <v-btn icon :to="'/edit-calendar/'+ type + '/' + d.year + '/' + d.id">
                <v-icon color="grey lighten-1">mdi-cog</v-icon>
              </v-btn>
            </v-list-item-action>
          </v-list-item>
          <v-divider></v-divider>
        </template>
      </v-card-text>
    </v-card>
      
  </v-dialog>
</template>

<script>
import { fs } from '@/db'
import { collection, getDocs, query, where, writeBatch, doc, setDoc } from 'firebase/firestore'
import { mixin } from '@/js/mixin'

export default {
  name: 'PastRounds',
  mixins: [mixin],
  data: () => {
    return {
      dialog: true,
      years: ['2025','2024', '2023', '2022', '2021', '2020'],
      yearData: [],
      cal: [],
      selectedYear: '2025',
      editMode: false
    }
  },
  computed: {
    type() {
      return this.$route.params.type
    },
    user() {
      return this.$store.getters.getUser
    },
    cardTitle() {
      if (this.type == 'bfg') {
        return '<span class="bfg-font"><span class="body-1">the</span>BFG</span>' 
      } else if (this.type == 'smss') {
        return '<span class="smss-font">SM$S</span>'
      } else if (this.type == 'vegas') {
        return '<span class="vegas-font black--text">Vegas</span>'
      } else if (this.type == 'mbWed') {
        return '<span class="mbwed-font white--text">Aftermath</span>'
      } else if (this.type == 't4g') {
        return '<span class="t4g-font black--text">T4G</span>'
      } else {
        return 'Past Rounds'
      }
    }
  },
  methods: {
    async getRounds(year) {

      if (!this.yearData.includes(year)) {
        this.yearData.push(year)
        let docs = await getDocs(query(collection(fs, 'years', year, 'calendar'), where('type', '==', this.type)))
        let c = this.cal
        docs.docs.forEach(doc => {
          c.push({id: doc.id, ...doc.data()})
        })
        this.cal = c.sort((a,b) => (a.iso > b.iso) ? 1 : ((b.iso > a.iso) ? -1 : 0))
      }
    },
    async selectYear(year)  {
      this.selectedYear = year
      this.getRounds(year)
    },
  },
  async created() {
    // this.selectedYear = new Date().getFullYear().toString()
    this.getRounds(this.selectedYear)
  }
}
</script>