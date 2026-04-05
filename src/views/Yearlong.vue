<template>
  <v-container class="bg" :key="x">
    <div class="d-flex justify-space-around px-4">
      <v-chip-group v-model="selectedYear">
        <v-chip v-for="year in years" :key="year" :value="year" active-class="primary--text" class="subtitle-1 mx-4">{{year}}</v-chip>
      </v-chip-group>
    </div>
    <div class="title">{{selectedYear}} {{(game == 'deuces') ? 'Net Deuces' : 'Birdie Wars'}}:</div>
    <v-expansion-panels>
      <v-expansion-panel v-for="(player, i) in rounds" :key="i">
        <v-expansion-panel-header class="py-0 px-2">
          <v-row no-gutters class="justify-space-between">
            <v-col cols="10">{{player.name}} ({{player.weeks.length}}/{{weeks_}})</v-col>
            <v-col cols="2">{{player.total}}</v-col>
          </v-row>
        </v-expansion-panel-header>
        <v-expansion-panel-content>
          <div v-for="(round, j) in player.weeks" :key="round.key" :class="{'primary--text': j < weeks_ - 2}">{{round.iso}}: {{round.num}}</div>
        </v-expansion-panel-content>
      </v-expansion-panel>
    </v-expansion-panels>
  </v-container>
</template>

<script>
//import moment from 'moment'
// import _ from 'lodash'
import {mixin} from '@/js/mixin'
import {fs, roundRef} from '@/db'
import { collection, doc, getDoc, getDocs, query, where } from '@firebase/firestore'

export default {
  mixins: [mixin],
  data() {
    return {
      rounds: {},
      selectedYear: '2025',
      years: ['2025','2024','2023','2022','2021','2020'],
      x: 0,
      calendar_: {},
      weeks_: 0,
    }
  },
  computed: {
    type() {
      return this.$route.params.type
    },
    game() {
      return (this.$route.params.game) ? this.$route.params.game : 'birds'
    },
  },
  methods: {
    async showRound(round) {
      let rRef = collection(fs, 'years', this.selectedYear, 'rounds')
      let d = await getDoc(doc(rRef, round))
      let stats = this.calcStats(d.data(), round)
      console.log(stats);
      this.$store.dispatch('setRoundDialog', stats)
    },
    async getStats(type) {
      this.$store.dispatch('setOverlay', 'Getting stats...')
      let cal = await getDocs(query(collection(fs, 'years', this.selectedYear, 'calendar'), where('type', '==', type), where('status', '==', 'mdi-check-bold')))
      let c = {}
      this.weeks_ = cal.docs.length
      cal.docs.forEach(doc => {
        doc.data().yearlong.forEach(y => {
          if (!c[y.name]) c[y.name] = {total: 0, weeks: []}
          c[y.name].total += y[this.game]
          c[y.name].weeks.push({key: y.key, num: y[this.game], iso: doc.data().iso})
        })
      })
      let y = []
      for (const n in c) {
        let weekSort = c[n].weeks.sort((a,b) => b.num - a.num)
        c[n].total = 0
        for (const w in c[n].weeks) {
          if (w < this.weeks_ - 2) c[n].total += c[n].weeks[w].num
        }
        y.push({name: n, total: c[n].total, weeks: weekSort})
      }
      let ySort = y.sort((a,b) => b.total - a.total)
      this.rounds = ySort
      this.$store.dispatch('setOverlay', null)
    }
  },
  watch: {
    selectedYear() {
      this.getStats(this.type)
    }
  },
  created() {
    this.getStats(this.type)
  }
}
</script>

<style>

</style>