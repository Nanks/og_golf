<template>
  <v-container id="player-stats" class="bg3" :key="x">
    <div>
      <div class="title">Current Indexes:</div>
      <div class="py-2 px-4">
        <div v-if="indexes.g" class="subtitle" @click="ghinDialog = true">GHIN: {{indexes.g}}</div>
        <div v-if="indexes.v" class="subtitle">Vegas: {{indexes.v}}</div>
        <div v-if="indexes.mb" class="subtitle">mbWed: {{indexes.mb}}</div>
      </div>
    </div>
    <v-divider class="py-2"></v-divider>
    <v-chip-group v-model="years" active-class="primary--text" mandatory multiple show-arrows>
      <v-chip small v-for="year in yearFilter" :key="year" :value="year">{{year}}</v-chip>
    </v-chip-group>
    <v-chip-group v-model="course" active-class="primary--text" mandatory show-arrows>
      <v-chip small v-for="course in courseFilter" :key="course" :value="course">{{course}}</v-chip>
    </v-chip-group>
    <v-row no-gutters class="d-flex justify-space-around mb-2">
      <v-col v-for="(n,s) in 9" :key="n" class="text-center">
        <v-sheet class="condense bg3">{{n}}</v-sheet>
        <v-sheet class="condense py-1 mx-1px" @click="viewHoleStats(s)">{{holeStats[s].avg.toFixed(2)}}</v-sheet>
      </v-col>
    </v-row>
    <v-row no-gutters class="d-flex justify-space-around mb-2">
      <v-col v-for="(n,s) in 9" :key="n" class="text-center">
        <v-sheet class="condense bg3">{{n + 9}}</v-sheet>
        <v-sheet class="condense py-1 mx-1px" @click="viewHoleStats(s + 9)">{{holeStats[s + 9].avg.toFixed(2)}}</v-sheet>
      </v-col>
    </v-row>
    <div class="mt-2">
      <div v-for="round in roundsByCourse[course]" :key="round.key" @click="showRound(round.data)">
        <div v-if="round.data.totals[2] > 0" class="bg2 my-1 px-2 py-1">
          <div class="d-flex justify-space-between">
            <div>{{round.data.date}}</div>
            <div class="text-right">{{round.data.totals[2]}}</div>
          </div>
          <div class="d-flex justify-space-between caption">
            <div>Tees: {{round.data.tees}}</div>
            <div class="text-center">Index: {{(round.data.index%1!=0)?round.data.index.toFixed(3):round.data.index}}</div>
            <div class="text-right">{{round.data.type}}</div>
          </div>
        </div>
      </div> 
    </div>

    <v-dialog v-model="holeDialog" scrollable fullscreen>
      <v-card>
        <div class="d-flex justify-end pa-4">
          <v-btn text color="success" @click="holeDialog = false">close</v-btn>
        </div>
        <v-card-title class="text-h5">Hole {{viewHole + 1}} - {{course}}</v-card-title>
        <v-divider></v-divider>
        <v-card-text class="title">
          <div>Number of Rounds: {{holeStats[viewHole].num}}</div>
          <div>Average Score: {{holeStats[viewHole].avg.toFixed(3)}}</div>
          <div>Min: {{holeStats[viewHole].min}} ({{holeStats[viewHole].minDates.length}})</div>
          <div>Max: {{holeStats[viewHole].max}} ({{holeStats[viewHole].maxDates.length}})</div>
          <div v-if="holeStats[viewHole].doubleEagleDates.length > 0">Double Eagles: {{holeStats[viewHole].doubleEagleDates.length}} ({{((holeStats[viewHole].doubleEagleDates.length / holeStats[viewHole].num) * 100).toFixed(2)}}%)</div>
          <div v-if="holeStats[viewHole].eagleDates.length > 0">Eagles: {{holeStats[viewHole].eagleDates.length}} ({{((holeStats[viewHole].eagleDates.length / holeStats[viewHole].num) * 100).toFixed(2)}}%)</div>
          <div v-if="holeStats[viewHole].birdieDates.length > 0">Birdies: {{holeStats[viewHole].birdieDates.length}} ({{((holeStats[viewHole].birdieDates.length / holeStats[viewHole].num) * 100).toFixed(2)}}%)</div>
          <div v-if="holeStats[viewHole].parDates.length > 0">Pars: {{holeStats[viewHole].parDates.length}} ({{((holeStats[viewHole].parDates.length / holeStats[viewHole].num) * 100).toFixed(2)}}%)</div>
          <div v-if="holeStats[viewHole].bogeyDates.length > 0">Bogeys: {{holeStats[viewHole].bogeyDates.length}} ({{((holeStats[viewHole].bogeyDates.length / holeStats[viewHole].num) * 100).toFixed(2)}}%)</div>
          <div v-if="holeStats[viewHole].doubleBogeyDates.length > 0">Double Bogeys: {{holeStats[viewHole].doubleBogeyDates.length}} ({{((holeStats[viewHole].doubleBogeyDates.length / holeStats[viewHole].num) * 100).toFixed(2)}}%)</div>
          <div v-if="holeStats[viewHole].otherDates.length > 0">Others: {{holeStats[viewHole].otherDates.length}} ({{((holeStats[viewHole].otherDates.length / holeStats[viewHole].num) * 100).toFixed(2)}}%)</div>
        </v-card-text>
      </v-card>
      
    </v-dialog>

    <v-dialog v-model="ghinDialog" hide-overlay transition="dialog-bottom-transition">
      <v-card class="bg3">
          <v-card-title>
              Current GHIN Index - {{ indexes.g }}
          </v-card-title>
          <v-card-text>
            <v-text-field placeholder="GHIN Index" type="number" dense color="primary" v-model="newGhin"></v-text-field>
          </v-card-text>
          <v-card-actions class="d-flex justify-end">
            <v-btn text color="error" class="mr-4" @click.stop="ghinDialog = false">Cancel</v-btn>
            <v-btn color="primary" @click="updateGhin">Update</v-btn>
          </v-card-actions>
      </v-card>
    </v-dialog>

    </v-container>
</template>

<script>
import {mixin} from '@/js/mixin'
import _ from 'lodash'
import { fs, playerRef } from '@/db'
import { getDoc, getDocs, doc, collection, where, query, orderBy, updateDoc } from 'firebase/firestore'

export default {
  mixins: [mixin],
  data() {
    return {
      years: [],
      course: 'Elks',
      stats: {},
      rounds: {'2025': [], '2024': [], '2023': [], '2022': [],'2021': [],'2020': [],'2019': [],'2018': [],'2017': [],'2016': []},
      calendar_: {},
      indexes: { g: null, v: null, mb: null},
      newGhin: 0,
      player: {},
      viewHole: 0,
      holeDialog: false,
      ghinDialog: false,
      x: 0,
    }
  },
  computed: {
    pKey() {
      return this.$route.params.key
    },
    courses() {
      return this.$store.getters.getCourses
    },
    yearFilter() {
      return Object.keys(this.rounds).sort().reverse()
    },
    courseFilter() {
      return Object.keys(this.roundsByCourse)
    },
    roundsByCourse() {
      let r = []
      let y = this.years
      y.sort().reverse().forEach(year => {
        r = r.concat(this.rounds[year])
      })
      return _.groupBy(r,'data.course')
    },
    holeStats() {
      let h = []
      for (let i = 0; i < 18; i++) {
        h[i] = { 
          total: 0, 
          num: 0, 
          avg: 0, 
          scores: [], 
          dates: [], 
          max: 0, 
          maxDates: [], 
          min: 100, 
          minDates: [],
          doubleEagleDates: [],
          eagleDates: [],
          birdieDates: [],
          parDates: [],
          bogeyDates: [],
          doubleBogeyDates: [],
          otherDates: []
        }
      }
      let rounds = this.roundsByCourse[this.course]
      if (rounds) {
        rounds.forEach((round, k) => {
          let pars = this.courses[round.data.course][round.data.tees].pars
          round.data.scores.forEach((s, i) => {
            if (s > 0) {
              h[i].total += s
              h[i].num++
              h[i].avg = h[i].total / h[i].num
              h[i].scores[k] = s
              h[i].dates[k] = round.data.date
              if (s < h[i].min) {
                h[i].min = s
                h[i].minDates = [round.data.date]
              } else if (s == h[i].min) {
                h[i].minDates.push(round.data.date)
              }
              if (s > h[i].max) {
                h[i].max = s
                h[i].maxDates = [round.data.date]
              } else if (s == h[i].max) {
                h[i].maxDates.push(round.data.date)
              }
              if (s == pars[i] - 3) h[i].doubleEagleDates.push(round.data.date)
              if (s == pars[i] - 2) h[i].eagleDates.push(round.data.date)
              if (s == pars[i] - 1) h[i].birdieDates.push(round.data.date)
              if (s == pars[i]) h[i].parDates.push(round.data.date)
              if (s == pars[i] + 1) h[i].bogeyDates.push(round.data.date)
              if (s == pars[i] + 2) h[i].doubleBogeyDates.push(round.data.date)
              if (s > pars[i] + 2) h[i].otherDates.push(round.data.date)
            }
          })
        })
      }
      return h
    },
  },
  methods: {
    showRound(round) {
      this.$store.dispatch('setRoundDialog', {round, cal: this.calendar_[round.type][round.iso]})
    },
    async getRounds(year) {
      this.$store.dispatch('setOverlay', 'Getting stats...')
      let r = []
      let cal = await getDocs(query(collection(fs, 'years', year, 'calendar'), orderBy('iso')))
      let d = {}
      cal.docs.forEach(c => {
        if (!d[c.data().type]) d[c.data().type] = {}
        d[c.data().type][c.data().iso] = c.data()
      })
      this.calendar_ = d
      let docs = await getDocs(query(collection(fs, 'years', year, 'rounds'),where('playerKey', '==', this.pKey),orderBy('iso', 'desc')))
      docs.docs.forEach(doc => {
        let t = (doc.data().type == 'other') ? {} : d[doc.data().type][doc.data().iso]
        let s = this.calcStats(doc.data(), doc.id, t)
        r.push({key: doc.id, data: s})
      })
      this.$store.dispatch('setOverlay', null)
      
      return r
    },
    async getIndexes() {
      let player = await getDoc(doc(playerRef,(this.pKey)))
      let p = player.data()
      let i = { g: null, v: null, mb: null}
        i.g = p.ghin.toFixed(1)
        if (p.groups.includes('vegas')) {
          let v = await this.getLeagueIndexData(this.pKey, 'vegas')
          i.v = v.handy.toFixed(3)
        } else {
          i.v = null
        }
        if (p.groups.includes('mbWed')) {
          let w = await this.getLeagueIndex(this.pKey, 'mbWed')
          i.mb = w.toFixed(3)
        } else {
          i.mb = null
        }
       this.course = (p.prefs.course) ? p.prefs.course : 'Elks'
       return i
    },
    viewHoleStats(h) {
      this.viewHole = h
      this.holeDialog = true
    },
    async updateGhin() {
      await updateDoc(doc(fs, 'players', this.pKey), {ghin: Number(this.newGhin)})
      this.indexes.g = this.newGhin
      this.ghinDialog = false
    }
    // updateYears(year) {
    //   return (this.years.includes(year)) ? this.years.filter(a => a != years) : this.years.push(year)
    // }
  },
  watch: {
    years(v, v2) {
      if (v2.length > 0 && v != v2) {
        v.forEach(year => {
          if (this.rounds[year].length == 0) {
            this.getRounds(year).then(t => {
              this.rounds[year] = t
            })
          }
        }) 
      }
    }
  },
  async created() {
    let currentYear = new Date().getFullYear().toString()
    this.rounds[currentYear] = await this.getRounds(currentYear)
    this.years = [currentYear]
    this.indexes =  await this.getIndexes() 
    this.newGhin = this.indexes.g
  }
}
</script>