<template>
  <v-container id="test" class="bg3">

    <div v-if="type == 'vegas'">
      <v-expansion-panels>
        <v-expansion-panel v-for="(data, name) in vegas" :key="name">
          <v-expansion-panel-header>
            <div class="d-flex justify-space-between subtitle-1">
              <div>{{name}}</div>
              <div>${{data.total.toFixed(2)}}</div>
            </div>
          </v-expansion-panel-header>
          <v-expansion-panel-content>
            <div class="body-2" v-for="(week, i) in data.data" :key="i">
              <span>{{week.week}} - {{week.rank}} - ${{week.value}}</span>
            </div>
          </v-expansion-panel-content>
        </v-expansion-panel>
      </v-expansion-panels>
    </div>
    <div v-if="type == 'mbWed'">
      <!-- <v-expansion-panels>
        <v-expansion-panel v-for="(data, name) in mbWed" :key="name">
          <v-expansion-panel-header>
            <div class="d-flex justify-space-between subtitle-1">
              <div>{{name}}</div>
              <div>${{data.total.toFixed(2)}}</div>
            </div>
          </v-expansion-panel-header>
          <v-expansion-panel-content>
            <div class="body-2" v-for="(week, i) in data.data" :key="i">
              <span> {{week.week}} - {{week.rank}} - ${{week.value}}</span>
            </div>
          </v-expansion-panel-content>
        </v-expansion-panel>
      </v-expansion-panels> -->
    </div>
    <!-- <v-btn @click="getPayout('vegas')">Payout</v-btn> -->
  </v-container>
</template>

<script>
  import _ from 'lodash'
import { fs, roundRef, playerRef, prevRoundRef, calRef } from '../db'
import { getDoc, getDocs, setDoc, updateDoc, query, where, orderBy, collection, doc } from 'firebase/firestore'

export default {
  name: 'Payout',
  data: () => {
    return {
      vegas: {

      },
      mbWed: {
        // 'Clint Lykken':{total: 305, data:[{week:'B',value:140,rank:'T2'},{week:1,value:35,rank:1},{week:2,value:25,rank:3},{week:6,value:15,rank:5},{week:7,value:20,rank:4},{week:16,value:35,rank:1},{week:18,value:35,rank:1}]},
        // 'Aaron Carr':{total: 50, data:[{week:1,value:30,rank:2},{week:17,value:20,rank:4}]},
        // 'Jared Degen':{total: 410, data:[{week:'B',value:190,rank:1},{week:1,value:25,rank:3},{week:7,value:25,rank:3},{week:8,value:30,rank:2},{week:'10(x2)',value:60,rank:2},{week:12,value:25,rank:3},{week:14,value:25,rank:3},{week:16,value:30,rank:2}]},
        // 'Chandler Edwards':{total: 315, data:[{week:'B',value:140,rank:'T2'},{week:'10(x2)',value:70,rank:1},{week:11,value:35,rank:1},{week:12,value:20,rank:4},{week:15,value:30,rank:2}]},
        // 'John Barse':{total: 75, data:[{week:1,value:15,rank:5},{week:13,value:25,rank:3},{week:17,value:35,rank:1}]},
        // 'Charley Jones':{total: 115, data:[{week:2,value:35,rank:1},{week:5,value:15,rank:5},{week:6,value:30,rank:2},{week:11,value:20,rank:4},{week:12,value:15,rank:5}]},
        // 'Brian Lintz':{total: 85, data:[{week:2,value:30,rank:2},{week:'10(x2)',value:40,rank:4},{week:17,value:15,rank:5}]},
        // 'Dan Gallegos':{total: 125, data:[{week:2,value:20,rank:4},{week:'4(x2)',value:30,rank:5},{week:6,value:25,rank:3},{week:13,value:30,rank:2},{week:16,value:20,rank:4}]},
        // 'Ben Mueller':{total: 260, data:[{week:'B',value:110,rank:5},{week:2,value:15,rank:5},{week:5,value:35,rank:1},{week:6,value:20,rank:4},{week:7,value:15,rank:5},{week:8,value:15,rank:5},{week:14,value:35,rank:1},{week:18,value:15,rank:5}]},
        // 'Barry Young':{total: 330, data:[{week:'B',value:120,rank:4},{week:'4(x2)',value:70,rank:1},{week:5,value:25,rank:3},{week:6,value:35,rank:1},{week:13,value:35,rank:1},{week:14,value:20,rank:4},{week:16,value:25,rank:3}]},
        // 'Matt Walker':{total: 160, data:[{week:'4(x2)',value:60,rank:2},{week:14,value:30,rank:2},{week:15,value:25,rank:3},{week:16,value:15,rank:5},{week:17,value:30,rank:2}]},
        // 'Jeff Howe':{total: 250, data:[{week:'B',value:105,rank:6},{week:'4(x2)',value:50,rank:3},{week:8,value:20,rank:5},{week:'10(x2)',value:50,rank:3},{week:11,value:25,rank:3}]},
        // 'Rob Tschetter':{total: 90, data:[{week:'4(x2)',value:40,rank:4},{week:5,value:20,rank:5},{week:11,value:15,rank:5},{week:15,value:15,rank:5}]},
        // 'Mato Standing High':{total: 30, data:[{week:5,value:30,rank:2}]},
        // 'Ken Beer':{total: 50, data:[{week:7,value:35,rank:1},{week:13,value:15,rank:5}]},
        // 'Ryan Larive':{total: 30, data:[{week:7,value:30,rank:2}]},
        // 'Jake Schad':{total: 90, data:[{week:8,value:35,rank:1},{week:12,value:30,rank:2},{week:18,value:25,rank:3}]},
        // 'Dustin Morrison':{total: 110, data:[{week:8,value:25,rank:3},{week:'10(x2)',value:30,rank:5},{week:12,value:35,rank:1},{week:15,value:20,rank:4}]},
        // 'Johnny Maclin':{total: 65, data:[{week:11,value:30,rank:2},{week:14,value:15,rank:5},{week:18,value:20,rank:4}]},
        // 'Brad Heilman':{total: 20, data:[{week:13,value:20,rank:4}]},
        // 'Garrett Meier':{total: 35, data:[{week:15,value:35,rank:1}]},
        // 'Kevin Hoffman':{total: 55, data:[{week:17,value:25,rank:3},{week:18,value:30,rank:2}]}
      }
    }
  },
  computed: {
    type() {
      return this.$route.params.type
    },
  },
  methods: {
    async getPayout(type) {
      let pay = {
        vegas: [45,35,30,25,20,15,0,0,0,0,0,0],
        mbWed: [35,30,25,20,15,10,0,0,0,0,0,0,0,0,0,0]
      }
      let payout = {
        'Nick Leonardo': {total:170, data:[
          {week: 'Birds',value: 170, rank: 1},
        ]},
        'Scott Clarke': {total:105, data:[
          {week: 'Birds',value: 105, rank: 'T2'},
        ]},
        'Joe Cameron': {total:105, data:[
          {week: 'Birds',value: 105, rank: 'T2'},
        ]},
        'John Crowson': {total:60, data:[
          {week: 'Birds',value: 60, rank: 4},
        ]},
        'Zach Hauser': {total:40, data:[
          {week: 'Birds',value: 40, rank: 5},
        ]},
        'Robert Buxton': {total:10, data:[
          {week: 'Birds',value: 10, rank: 'T6'},
        ]},
        'Jonny Kooiman': {total:-110, data:[
          {week: 'League',value: -120, rank: 2024},
          {week: 'Birds',value: 10, rank: 'T6'},
        ]},
        'Todd Giesey': {total:145, data:[
          {week: 'Deuces',value: 145, rank: 'T1'},
        ]},
        'John Gregor': {total:145, data:[
          {week: 'Deuces',value: 145, rank: 'T1'},
        ]},
        'Dave Jones': {total:75, data:[
          {week: 'Deuces',value: 75, rank: 'T3'},
        ]},
        'Ted Garstenshlager': {total:75, data:[
          {week: 'Deuces',value: 75, rank: 'T3'},
        ]},
        'Mike McDaniel': {total:40, data:[
          {week: 'Deuces',value: 40, rank: 5},
        ]},
        'Shawn Heilman': {total:20, data:[
          {week: 'Deuces',value: 20, rank: 6},
        ]},
        'Jim Hoff': {total:-150, data:[
          {week: 'League',value: -150, rank: 2024},
        ]},
        'Thane Lees': {total:-100, data:[
          {week: 'League',value: -100, rank: 2024},
        ]},
      }
      let cals = await getDocs(query(calRef, where('type', '==', type), orderBy('iso')))
      let rounds = {}
      cals.forEach(async cal => {
        let c = cal.data()
        if (!rounds[c.iso]) rounds[c.iso] = []
        let docs = await getDocs(query(roundRef, where('iso', '==', c.iso), where('type', '==', c.type)))
        let r = []
        docs.forEach(doc => {
          let d = doc.data()
          if (!d.scores.includes(0)) {
            let chicago = this.calcChicago(d)
            d = {...d, chicago}
          }
          if (!d.scores.includes(0)) {
            r.push({name: d.name, scores: d.scores, net:(_.sum(d.scores) - d.index), chicago: _.sum(d.chicago) + (d.index - 36), index: d.index})
          }
          r = r.sort((a, b) => a.net - b.net)
          if (c.game.includes('Chicago Points')) {
            r = r.sort((a, b) => b.chicago - a.chicago)
          }
        })
        for (let i = 0; i < 6; i++) {
          if (!payout[r[i].name]) payout[r[i].name] = {total: 0, data: []}
          payout[r[i].name].data.push({week: c.iso, value: pay[type][i], rank: i + 1})
          payout[r[i].name].total = payout[r[i].name].total + pay[type][i]
        }
      })
      return payout
    },
    calcChicago(round) {
      let pars = [4,4,4,3,4,3,5,5,3,4,5,4,5,3,4,3,4,5]
      return round.scores.map((score, i) => {
        return (score > 0 && (pars[i] - score) > -2) ? 2 * Math.pow(2, (pars[i] - score)) : 0
      })
    },
  },
  async created() { 
    this.$store.dispatch('setOverlay', 'Getting players...')
    let p = await this.getPayout(this.type)
    this.vegas = p
    this.$store.dispatch('setOverlay', null)
  }
}
</script>



