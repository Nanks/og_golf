<template>
  <v-container fluid class="scorecard pa-0 mt-0 bg">
    <v-row no-gutters justify="center">
      <v-col cols="12" sm="6">

        <v-row no-gutters class="bg d-flex justify-space-around my-2">
          <v-col cols="2" class="pa-0 text-center">
            <v-btn small text color="accent" @click="editRound">Edit</v-btn>
          </v-col>
          <v-col class="pa-0 text-center">
          <v-btn-toggle v-model="side" active-class="nav" dense color="primary" group tile>
            <v-btn text class="my-0">Front</v-btn>
            <v-btn text class="my-0">Back</v-btn>
          </v-btn-toggle>
          </v-col>
          <v-col cols="2" class="pa-0 text-center">
            <v-btn small text color="accent" @click="endDialog = true">End</v-btn>
          </v-col>
        </v-row>

        <v-divider></v-divider>

        <div v-if="isSideGame().game" class="d-flex justify-space-between px-4 py-1">
          <div class="text-center">{{isSideGame().game}}</div>
          <div class="text-center">${{isSideGame().worth.toFixed(2)}}</div>
          <div class="text-center"><v-icon @click="pressSideGame(-1)" class="mr-2">mdi-minus-circle-outline</v-icon>x{{isSideGame().mult}}<v-icon @click="pressSideGame(1)" class="ml-2">mdi-plus-circle-outline</v-icon></div>
        </div>

        <v-divider></v-divider>

        <v-slide-y-transition hide-on-leave>
          <v-sheet v-if="side">
            <v-container v-for="(round, key) in crStats()" :key="key" class="bg3 pa-0 mb-1">
              <scores :side="side" :round="round" :cal="cal" edit="true" @clicked="onTap" :key="key_" />
            </v-container>
          </v-sheet>
        </v-slide-y-transition>

        <v-slide-y-reverse-transition hide-on-leave>
          <v-sheet v-if="!side">
            <v-container v-for="(round, key) in crStats()" :key="key" class="bg3 pa-0 mb-1">
              <scores :side="side" :round="round" :cal="cal" edit="true" @clicked="onTap" :key="key_" />
            </v-container>
          </v-sheet>
        </v-slide-y-reverse-transition>
        
        <v-dialog v-model="endDialog" persistent max-width="400px" transition="dialog-transition">
          <v-card>
            <v-card-title primary-title>End Round</v-card-title>

            <v-card-text class="title">
              Are you sure you want to end this round?
            </v-card-text>
            <v-divider></v-divider>
            <v-card-actions class="text-right">
              <v-row no-gutters class="d-flex justify-end">
              <v-btn text color="error" @click="endDialog = false">no</v-btn>
              <v-btn text color="success" :loading="saving" @click="endRound">yes</v-btn>
              </v-row>
            </v-card-actions>
          </v-card>
        </v-dialog>

        <v-dialog v-model="editDialog" persistent max-width="400px">
          <v-card>
            <v-card-title>Edit Players</v-card-title>
            <v-divider></v-divider>
            <v-card-text class="pa-0">
              <v-list dense>
                <v-list-item v-for="(round, key) in currentRounds" :key="key">  
                  <v-row no-gutters class="d-flex justify-space-between title">
                    <v-col cols="9">{{round.name}}</v-col>
                    <v-col class="text-right"><v-btn icon @click="showConfirmRemovePlayer(key)"><v-icon>mdi-delete</v-icon></v-btn></v-col>
                  </v-row>
                </v-list-item>
              </v-list>
              <v-divider></v-divider>

            </v-card-text>
            <v-card-actions>
              <v-row no-gutters class="d-flex justify-end">
              <v-btn text color="error" @click="editDialog = false">close</v-btn>
              </v-row>
            </v-card-actions>
          </v-card>
        </v-dialog>

        <v-dialog :value="removeDialog" z-index="3" persistent max-width="400px" transition="dialog-transition">
          <v-card>
            <v-card-title primary-title>Delete Player</v-card-title>
            <v-divider></v-divider>
            <v-card-text class="title py-6">
              Remove {{removePlayerName}}?
            </v-card-text>
            <v-divider></v-divider>
            <v-card-actions class="text-right">
              <v-row no-gutters class="d-flex justify-end">
              <v-btn text color="error" @click="removeDialog = false">no</v-btn>
              <v-btn text color="success" :loading="saving" @click="removePlayer">yes</v-btn>
              </v-row>
            </v-card-actions>
          </v-card>
        </v-dialog>

        <v-dialog :value="modal" persistent max-width="400px">
          <v-card>
            <v-card-title class="pb-0">Hole {{hole + 1}}</v-card-title>
            <v-divider />
            <v-card-text class="pa-2" :key="key_">
              <template>
                <div v-for="(c, r) in currentRounds" :key="r" class="px-2">
                  <div class="title" @click="setSideGame(r)">{{currentRounds[r].name}}</div>
                  <div class="d-flex justify-end">
                      <v-icon @click="setScore(r, -1)">mdi-minus-circle-outline</v-icon>
                      <div class="text-center bg title px-6 mx-1" width="48px">{{currentRounds[r].scores[hole]}}</div>
                      <v-icon @click="setScore(r, 1)">mdi-plus-circle-outline</v-icon>
                  </div>
                  <v-divider class="mt-2" />
                </div>
              </template>
              <div v-if="isSideGame()">
                <div :class="{'primary--text': sgSetType == 'partners'}" @click="sgSetType = 'partners'">Side Game Partners:</div>
                <div v-for="key in sideGame.partners" :key="key">{{currentRounds[key].name}}</div>
                <div v-if="sideGameError" class="caption error--text">{{sideGameError}}</div>
                <div v-if="isSideGame().game == 'Umbrella'">
                  <v-divider class="my-2"></v-divider>
                  <div :class="{'primary--text': sgSetType == 'greenie'}" @click="sgSetType = 'greenie'">Greenie:</div>
                  <div>{{(currentRounds[sideGame.greenie]) ? currentRounds[sideGame.greenie].name : null}}</div>
                </div>
              </div>
            </v-card-text>
            <v-divider></v-divider>
            <v-card-actions class="justify-end">
              <v-btn text color="primary" :loading="saving" @click.native="updateRounds">OK</v-btn>
            </v-card-actions>
          </v-card>
        </v-dialog>

      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import Scores from '../components/Scores'
import { fs, roundRef } from '@/db'
import _ from 'lodash'
//import moment from 'moment'
import {mixin} from '@/js/mixin'
import { deleteDoc, doc, writeBatch } from '@firebase/firestore'

export default {
  name: 'Scorecard',
  mixins: [mixin],
  components: {
    'scores': Scores
  },
  data() {
    return {
      side: 0,
      cals: null,
      endDialog: false,
      removeDialog: false,
      editDialog: false,
      removePlayerKey: null,
      key_: 0,
      modal: false,
      saving: false,
      hole: null,
      sideGame: {
        partners: [],
        greenie: null,
      },
      sideGameError: null,
      sgSetType: 'partners',
    }
  },
  computed: {
    courses() {
      return this.$store.getters.getCourses
    },
    currentRounds() {
      return this.$store.getters.getCurrentRounds
    },
    removePlayerName() { 
      return (this.currentRounds[this.removePlayerKey]) ? this.currentRounds[this.removePlayerKey].name : null
    },
    cal() {
      return this.$store.getters.getCalendar
    }
  },
  methods: {
    crStats() {
      // console.log(this.cal);
      let s = {}
      for (let r in this.currentRounds) {
        let i = this.cal.findIndex(e => e.type = this.currentRounds[r].type)
        s[r] = this.calcStats(this.currentRounds[r], r, this.cal[i])
      }
      return s
    },
    isSideGame() {
      let result = false
      for (let r in this.currentRounds) {
        if (this.currentRounds[r].sideGame.game) result = this.currentRounds[r].sideGame
      }
      return result
    },
    editRound() {
      this.editDialog = true
    },
    onTap(i) {
      this.hole = i
      this.modal = true
    },
    setSideGame(key) {
      this.sideGameError = null
      if (this.sgSetType == 'partners') {
        if (this.sideGame.partners.includes(key)) {
          this.sideGame.partners.splice(this.sideGame.partners.indexOf(key),1)
        } else {
          this.sideGame.partners.push(key)
        }
      } else {
        this.sideGame[this.sgSetType] = key
      }
      
    },
    setScore(key, s) {
      if (this.currentRounds[key].scores[this.hole] == 0) {
        this.currentRounds[key].scores[this.hole] = this.courses[this.currentRounds[key].course][this.currentRounds[key].tees].pars[this.hole]
        this.key_++
      } else {
        if (this.currentRounds[key].scores[this.hole] + s >= 0) {
          this.currentRounds[key].scores[this.hole] += s
          this.key_++
        }
      } 
    },
    async pressSideGame(n) {
      let mult = (n > 0) ? this.isSideGame().mult * 2 : (this.isSideGame().mult > 1) ? this.isSideGame().mult / 2 : this.isSideGame().mult
      let batch = writeBatch(fs)
      for (let r in this.currentRounds) {
        let update = this.currentRounds[r].sideGame
        update.mult = mult
        batch.update(doc(roundRef,r), {'sideGame': update})
      }
      await batch.commit()
    },
    async updateRounds() {
      let sideGame = this.isSideGame()
      if (sideGame && this.sideGame.partners.length < 1) {
        this.sideGameError = 'Check sidegame parters'
      } else {
        let sideGameResults =  (sideGame) ? this.calcSidegames(sideGame, this.sideGame, this.currentRounds, this.hole) : {}
       
        
        this.saving = true
        let batch = writeBatch(fs)
        for (let r in this.currentRounds) {
          if (!_.isEmpty(sideGameResults)) this.currentRounds[r].sideGameResults[this.hole] = sideGameResults
          batch.update(doc(roundRef, r), {'scores': this.currentRounds[r].scores, 'sideGameResults': this.currentRounds[r].sideGameResults})
        }
        await batch.commit()
        this.modal = false
        this.saving = false
      } 
    },
    calcSidegames(game, results, rounds, hole) {
      let t2 = Object.keys(rounds).filter(key => !results.partners.includes(key))
      let t1 = results.partners
      let s1 = t1.map(key => rounds[key].scores[hole])
      let s2 = t2.map(key => rounds[key].scores[hole]).sort()
      let par = this.courses[rounds[t1[0]].course][rounds[t1[0]].tees].pars[hole]
      let t1bird = Math.min(...s1) < par
      let t2bird = Math.min(...s2) < par
      let result = {high: null, low: null, team: null, greenie: null, birdie: null, points: {team: null, points: 0, money: 0}}
      if (rounds[t1[0]].sideGame.game == 'Umbrella') { 
        result.high = (Math.max(...s1) > s2[1]) ? 't2' : (s2[1] > Math.max(...s1)) ? 't1' : null
        result.low = (Math.min(...s1) < Math.min(...s2)) ? 't1' : (Math.min(...s2) < Math.min(...s1)) ? 't2' : null
        result.team = (Math.min(...s1) + Math.max(...s1) < (s2[0] + s2[1])) ? 't1' : ((s2[0] + s2[1]) < Math.min(...s1) + Math.max(...s1)) ? 't2' : null
        result.greenie = t1.includes(results.greenie) ? 't1' : t2.includes(results.greenie) ? 't2' : null
        result.birdie = (t1bird && !t2bird) ? 't1' : (t2bird && !t1bird) ? 't2' : null
        console.log(result);
        let t1num = (_.countBy(result, k => k == 't1')[true]) ? _.countBy(result, k => k == 't1')[true] : 0
        let t2num = (_.countBy(result, k => k == 't2')[true]) ? _.countBy(result, k => k == 't2')[true] : 0
        result.points.team = (t1num > t2num) ? t1 : (t2num > t1num) ? t2 : []
        result.points.points = (t1num > t2num) ? t1num - t2num : (t2num > t1num) ? t2num - t1num : 0
        if (result.points.points == 5) result.points.points = 10
        if (t1.length == 1) result.points.points *= 2
        result.points.points = result.points.points * rounds[t1[0]].sideGame.mult
        result.points.money = result.points.points * rounds[t1[0]].sideGame.worth
      } else if (rounds[t1[0]].sideGame.game == 'Vegas') {
        let t1vegas = (t2bird || Math.max(...s1) > 9) ? Math.max(...s1) * 10 + Math.min(...s1) : Math.min(...s1) * 10 + Math.max(...s1)
        let t2vegas = (t1bird || Math.max(...s2) > 9) ? Math.max(...s2) * 10 + Math.min(...s2) : Math.min(...s2) * 10 + Math.max(...s2)
        result.points.team = (t1vegas > t2vegas) ? t2 : (t2vegas > t1vegas) ? t1 : []
        result.points.points = Math.max(t1vegas, t2vegas) - Math.min(t1vegas, t2vegas)
        result.points.points = result.points.points * rounds[t1[0]].sideGame.mult
        result.points.money = result.points.points * rounds[t1[0]].sideGame.worth
      }

      this.sideGame = { partners: [], greenie: null }
      this.sideGameError = null
      this.sgSetType= 'partners'
      return result.points
    },
    showConfirmRemovePlayer(key) {
      this.removePlayerKey = key
      this.removeDialog = true
    },
    async removePlayer() {
      this.saving = true
      delete this.currentRounds[this.removePlayerKey]
      await deleteDoc(doc(roundRef,this.removePlayerKey))
      let crKeys = Object.keys(this.currentRounds)
      let batch = writeBatch (fs)
      crKeys.forEach(key => {
        batch.update(doc(roundRef,key), {'roundKeys': crKeys})
      })
      await batch.commit()
      this.saving = false
      if (crKeys.length <= 0) {
        this.$store.dispatch('setCurrentRounds', null)
        this.$router.push('/')
      } else {
        this.key_++
        this.removeDialog = false
      }
    },
    async endRound() {
      this.saving = true
      let crKeys = Object.keys(this.currentRounds)
      let batch = writeBatch(fs)
      crKeys.forEach(key => {
        if (_.sum(this.currentRounds[key].scores) === 0) {
          batch.delete(doc(roundRef,key))
        } else {
          batch.update(doc(roundRef, key), {status: 'end'})
          this.currentRounds[key].status = 'end'
        }
        
      })
      await batch.commit()
      this.$store.dispatch('setCurrentRounds', null)
      this.endDialog = false
      this.saving = false
      this.$router.push('/')
    }
  },

}
</script>