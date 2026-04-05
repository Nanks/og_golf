<template>
  <v-container class="bg3" :key="x">
    <div class="d-flex justify-space-between px-4 py-2">
      <div class="title">Leaderboard:</div>
      <div v-if="$route.params.live == 'live'">
        <v-btn small color="accent" :loading="loading" @click="getRounds">
          refresh
          <v-icon right>mdi-refresh</v-icon>
        </v-btn>
      </div>
    </div>

    <div v-if="games">
      <div v-for="g in games" :key="g">
          <v-card v-if="(g != 'Blind Best Ball' && g != 'Stroke Play')" class="mb-4">
            <v-card-title class="px-4 py-2">{{g}}<span v-if="getData[g].money">: ${{getData[g].money.toFixed(2)}}</span></v-card-title>
            <v-card-text class="body-1">
              <div v-for="(d, j) in getData[g].scores" :key=j>
                <v-row v-if="d.vis > 1 || getData[g].vis > 1" no-gutters class="px-0 py-0" @click="showRound(d.key)">
                  <v-col v-if="getData[g].layout == 1" cols="4" class="pa-0">Hole {{d.hole}}</v-col>
                  <v-col v-if="getData[g].layout == 2" cols="2" class="pa-0">{{d.rank}}</v-col>
                  <v-col cols="6" class="pa-0 text-center">{{d.name}}</v-col>
                  <v-col v-if="getData[g].layout == 1" cols="2" class="pa-0 text-right">{{d.score}}</v-col>
                  <v-col v-if="getData[g].layout == 2 && d.styled" cols="4" class="pa-0 text-right">{{d.styled}}<span v-if="d.thru" class="grey--text">({{d.thru}})</span></v-col>
                  <v-col v-if="getData[g].layout == 2 && !d.styled" cols="4" class="pa-0 text-right">{{d.raw}}<span v-if="d.thru" class="grey--text">({{d.thru}})</span></v-col>
                </v-row>
              </div>
            </v-card-text>
          </v-card>
      </div>
    
      <v-card v-if="cal.game.includes('Blind Best Ball')" class="mb-4">
        <v-card-title class="px-4 py-2">Blind Best Ball</v-card-title>
        <v-card-text class="body-1">
          <div v-if="(!cal.bbbKeys || cal.bbbKeys.length < 2) && (user.admin == 'super' || user.admin == type)">
            <v-btn color="primary" @click="getbbbKeys">set teams - ({{Object.keys(rnds).length}})</v-btn>
          </div>
          <div v-for="(d, j) in blindBestBall()" :key=j>
            <v-row no-gutters class="px-0 py-0">
              <v-col cols="11" class="pa-0">{{d[0].name}}, {{d[1].name}}</v-col>
              <v-col class="pa-0 text-right">{{d[2].total}}</v-col>
            </v-row>
          </div>
        </v-card-text>
      </v-card>
    </div>

    <v-dialog fullscreen scrollable v-model="getKeysDialog">
      <v-card>
        <v-card-text>
          <v-select chips v-model="bbbKeys" :items="bbbKeys" multiple deletable-chips ></v-select>
        </v-card-text>
        <v-card-actions>
          <v-row class="d-flex justify-end">
            <v-btn text color="error" @click="getKeysDialog = false">cancel</v-btn>
            <v-btn text color="success" @click="setbbbKeys">ok</v-btn>
          </v-row>
        </v-card-actions>
      </v-card>
    </v-dialog>

  </v-container>
</template>

<script>
import _ from 'lodash'
import { fs } from '@/db'
import moment from 'moment'
import { mixin } from '@/js/mixin'
import { getDocs, query, where, collection } from '@firebase/firestore'


export default {
  name: 'Leaders',
  mixins: [mixin],
  components: {

  },
  data: () => {
    return {
      getKeysDialog: false,
      bbbKeys: [],
      cal: {game:[], type: 'other'},
      calGames: [],
      rnds: [],
      rnd_games: {},
      rounds: {},
      roundStats: {},
      x: 0,
      loading: false
    }
  },
  computed: {
    user() {
      return this.$store.getters.getUser
    },
    courses() {
      return this.$store.getters.getCourses
    },
    year() {
      return (this.$route.params.year) ? this.$route.params.year : moment().format('YYYY')
    },
    iso() {
      return (this.$route.params.date) ? this.$route.params.date : moment().format('YYYY-MM-DD')
    },
    type() {
      return (this.$route.params.type) ? this.$route.params.type : 'other'
    },
    games() {
      let g = this.cal.game
      if (!g.includes('Net Score')) g.push('Net Score')
      if (this.cal.type == 'vegas') {
        g.push('Net Birdies')
        g.push('Net Deuces')
      }
      if (this.cal.type == 'mbWed') g.push('Net Birdies')
      return g
    },
    moneyPerGame() {
      return (this.cal.per) ? this.cal.per / this.calGames.length : 5
    },
    getData() {

      let d = {
        "Gross Skins": {layout: 1, vis: 2, scores: []},
        "Net Skins": {layout: 1, vis: 2, scores: []},
        "Deuce Pot": {layout: 1, vis: 2, scores: []},
        "Net Score": {layout: 2, scores: []},
        "Gross Score": {layout: 2, scores: []},
        "Total Score": {layout: 2, scores: []},
        "Chicago Points": {layout: 2, scores: []},
        "Modified Chicago": {layout: 2, scores: []},
        "Blind Best Ball": {layout: 2, scores: []},
        "Net Birdies": {layout: 2, scores: []},
        "Net Deuces": {layout: 2, scores: []}
      }

      let h = (this.cal.holes) ? this.cal.holes : 18 
      
      this.rnds.forEach(r => {
          let i = (this.cal.holes == 9) ? Math.round(r.index / 2) : r.index
          let t = (r.scores.filter(e => e > 0).length == h) ? 'F' : r.scores.filter(e => e > 0).length
          d["Net Score"].scores.push({name: r.name, key: r.key, vis:_.sum(r.scores),  thru: t, raw: r.net[2], styled: this.styleScore(r.net[2], 'net')})
          d["Gross Score"].scores.push({name: r.name, key: r.key, vis:_.sum(r.scores), thru: t, raw: r.gross[2], styled: this.styleScore(r.gross[2], 'gross')})
          d["Total Score"].scores.push({name: r.name, key: r.key, vis:_.sum(r.scores), thru: t, raw: r.totals[2]})
          d["Chicago Points"].scores.push({name: r.name, key: r.key, vis:_.sum(r.scores), thru: t, raw: this.styleScore((_.sum(r.chicago)) + i - (36 / (18 / h)), 'chicago')})
          d["Modified Chicago"].scores.push({name: r.name, key: r.key, vis:_.sum(r.scores), thru: t, raw: this.styleScore((_.sum(r.modChicago)) + i - (36 / (18 / h)), 'chicago')})
          d["Net Birdies"].scores.push({name: r.name, key: r.key, vis:_.sum(r.scores), thru: t, raw: (_.sum(r.birds))})
          d["Net Deuces"].scores.push({name: r.name, key: r.key, vis:_.sum(r.scores), thru: t, raw: (_.sum(r.deuces))})
          
      })
 
      d["Gross Skins"].scores = this.skins()[0]
      d["Gross Skins"].money = this.skins()[1]
      d["Net Skins"].scores = this.skins('net')[0]
      d["Net Skins"].money = this.skins('net')[1]
      d["Deuce Pot"].scores = this.deucePot()[0]
      d["Deuce Pot"].money = this.deucePot()[1]
      d["Net Score"].scores = this.rankRounds(d["Net Score"].scores)
      d["Gross Score"].scores = this.rankRounds(d["Gross Score"].scores)
      d["Total Score"].scores = this.rankRounds(d["Total Score"].scores)
      d["Chicago Points"].scores = this.rankRounds(d["Chicago Points"].scores, 'd')
      d["Modified Chicago"].scores = this.rankRounds(d["Modified Chicago"].scores, 'd')
      d["Net Birdies"].scores = this.rankRounds(d["Net Birdies"].scores, 'd')
      d["Net Deuces"].scores = this.rankRounds(d["Net Deuces"].scores, 'd')

      return d
    },
  },
  methods: {
    styleScore(s, t) {
      let score = (t == 'net' || t == 'chicago') ? (s%1 == 0) ? s : s.toFixed(3) : s
      return (t == 'net' || t == 'gross') ? 
        (s > 0) ? 
          '+' + String(score) : 
          (s == 0) ? 
            'E' : score   
        : score
    },
    rankRounds(r, t) {
      let r2 = (t == 'd') ? r.sort((a, b) => b.raw - a.raw) : r.sort((a, b) => a.raw - b.raw)
      let n = 1
      let rnd = r2.map((round, i) => {
        if (this.type == 'net' && this.cal.status == 'mdi-check-bold' && round.round.scores.indexOf(0) >=0) {
          round.rank = 'X'  
        } else {
          if (r[i + 1] && round.raw == r[i + 1].raw) {
            round.rank = 'T' + String(n)
          } else if (r[i - 1] && round.raw == r[i - 1].raw) {
            round.rank = 'T' + String(n)
            n = i + 2
          } else {
            round.rank = n
            n++
          }
        }
        return round
      })
      return rnd  
    },
    async getRounds() {     
      this.$store.dispatch('setOverlay', 'Getting round data...')
      this.loading = true
      this.roundStats = {}
      let rounds = {}
      this.rnds = []
      let calDoc = await getDocs(query(collection(fs, 'years', this.year, 'calendar'), where('iso', '==', this.iso), where('type', '==', this.type)))
      calDoc.forEach(c => {
        this.cal = {...c.data(), id: c.id}
        this.calGames = c.data().game
      })
      let temp = await getDocs(query(collection(fs, 'years', this.year, 'rounds'), where('iso', '==', this.iso), where('type', '==', this.type)))
      temp.forEach(r => {
        if (_.sum(r.data().scores) != 0) {
          this.rnds.push(this.calcStats(r.data(), r.id, this.cal))
          rounds[r.id] = r.data()
        }
      })

      this.$store.dispatch('setOverlay', null)
      this.loading = false
      this.x++
    },
    skins(type) {
      let skins = []
      this.rnds.forEach(r => {
        r.scores.forEach((score, i) => {
          let pops = (type == 'net') ? r.pops[i] : 0
          if (!skins[i] || (score > 0 && (score - pops) < skins[i].score)) {
            skins[i] = {
              hole: i + 1,
              name: r.name,
              key: r.key,
              tie: 'no',
              score: score - pops,
            }
          } else {
            if (score == 0 || (skins[i] && score - pops == skins[i].score)) {
              skins[i].tie = 'yes'
            }
          }
        })
      })
      let s = skins.filter(e => e.tie == 'no')
      let money = (s.length > 0) ? (this.rnds.length * this.moneyPerGame) / s.length : 0
      return [s, money]
    },
    deucePot() {
      let deuces = []
      
      this.rnds.forEach(r => {
        r.scores.forEach((score, i) => {
          if (score > 0 && score <= 2) {
            deuces.push({
              hole: i + 1,
              name: r.name,
              key: r.key,
              score,
            })
          }
        })     
      })
      let money = (deuces.length > 0) ? (this.rnds.length * this.moneyPerGame) / deuces.length : 0
      return [deuces, money]
    },
    getbbbKeys() {
      this.bbbKeys = (Object.keys(_.groupBy(this.rnds, 'name')))
      console.log(this.bbbKeys);
      if (this.bbbKeys.length % 2 > 0) {
        this.getKeysDialog = true
      } else {
        this.setbbbKeys()
      }
    },
    async setbbbKeys() {
      let keys = this.bbbKeys
      this.getKeysDialog = false
      for (let i = keys.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [keys[i], keys[j]] = [keys[j], keys[i]];
      }
      console.log(keys);
      this.cal.bbbKeys = keys
      await fs.collection('years').doc(this.year).collection('calendar').doc(this.cal.id).update({bbbKeys: keys})
    },
    blindBestBall() {
      let names = (this.cal.bbbKeys) ? this.cal.bbbKeys : []
      let rounds = _.groupBy(this.rnds,'name')
      let bbb = []
      if (Object.keys(rounds).length > 0) {
      names.forEach((name, i) => {
        if (i % 2 == 0) {
          let r1 = rounds[names[i]][0]
          let r2 = rounds[names[i + 1]][0]

          let bb = r1.scores.map((s, k) => {
            if (s > 0 && r2.scores[k] > 0) {
              return (r1.scores[k] - r1.pops[k] <= r2.scores[k] - r2.pops[k]) ? r1.scores[k] - r1.pops[k] : r2.scores[k] - r2.pops[k]
            } else {
              return 0
            }
          })
          bbb.push([
            { name: r1.name, scores: r1.scores, pops: r1.pops, },
            { name: r2.name, scores: r2.scores, pops: r2.pops, },
            { bb: bb, total: _.sum(bb) }
          ])
        }
      })
      }
      bbb.sort((a, b) => {
        return a[2].total - b[2].total
      })
      return bbb
    },
    showRound(key) {
      let r = this.rnds.filter(e => e.key == key)
      this.$store.dispatch('setRoundDialog', {round: r[0], cal: this.cal})
    }
  },
  watch: {
    $route() {
      this.getRounds()
    },
  },
  async created() {
    this.getRounds()
  },
}

</script>

<style>

</style>