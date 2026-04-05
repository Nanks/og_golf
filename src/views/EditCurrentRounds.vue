<template>
  <v-container id="edit-current-rounds" class="bg2">
    <div>
      <v-row no-gutters class="d-flex justify-space-between pa-0">
        <v-col cols="6">Current Rounds</v-col>
        <v-col cols="6" class="text-right" @click.stop="showDatePicker = true"><v-btn small color="accent">{{showDate}}</v-btn></v-col>
      </v-row>
    </div>
    <v-divider class="my-2"></v-divider>

    <div v-for="(round, key) in rounds" :key="key">
      <!-- <div v-if="round.scores.includes(0)"> -->
      <v-row class="d-flex justify-space-between pa-0">
        <v-col cols="6">{{round.name}} ({{round.index.toFixed(3)}})</v-col>
        <v-col cols="2" class="text-center" @click="getType(key)">{{round.type}}</v-col>
        <v-col cols="2" class="text-center" @click="changeStatus(key)">{{round.status}}</v-col>
        <v-col cols="2" class="text-right" @click="confirmDelete(key)"><v-icon>mdi-delete</v-icon></v-col>
      </v-row>
      <v-row class="mb-2">
        <v-col class="py-0" @click="showScoresDialog(key)">{{round.scores}}</v-col>
      </v-row>
      <v-divider></v-divider>
      <!-- </div> -->
    </div>

    <v-overlay :value="showDatePicker">
      <v-row justify="center">
        <v-date-picker v-model="showDate"></v-date-picker>
      </v-row>
      <v-row justify="end" class="bg2">
        <v-btn text color="primary" @click="showDatePicker = false">close</v-btn>
      </v-row>
    </v-overlay>

    <v-dialog :value="scoresDialog">
      <v-card>
        <v-card-title>
          <div v-if="updateKey">{{rounds[updateKey].name}}</div>
        </v-card-title>
        <v-divider></v-divider>
        <v-card-text>
          <div v-if="updateKey">
            <v-row no-gutters>
              <v-col cols="2" v-for="(scores, i) in rounds[updateKey].scores" :key="i">
                <v-text-field v-model.number="rounds[updateKey].scores[i]" type="number" :label="String(i + 1)"></v-text-field>
              </v-col>
            </v-row>
          </div>
        </v-card-text>
        <v-divider></v-divider>
        <v-card-actions>
          <v-row no-gutters justify="end">
            <v-btn text color="error" @click="scoresDialog=false">cancel</v-btn>
            <v-btn text color="primary" @click="updateRound(updateKey)">update</v-btn>
          </v-row>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-dialog :value="typeDialog" persistent scrollable>
      <d-select :data="selector" @clicked="setType" @closer="typeDialog = false"></d-select>
    </v-dialog>

    <v-overlay v-model="deleteDialog">
      <v-card>
        <v-card-text>
          Are you sure you want to delete this round?
        </v-card-text>
        <v-card-actions class="d-flex justify-end">
          <v-btn text color="error" @click="deleteDialog = false">no</v-btn>
          <v-btn text color="primary" @click="removeRound">yes</v-btn>
        </v-card-actions>
      </v-card>
    </v-overlay>
      
  </v-container>
</template>

<script>
import Selector from '@/components/Selector'
import moment from 'moment'
//import _ from 'lodash'
import { roundRef } from '@/db'
import { deleteDoc, doc, getDocs, query, setDoc, where } from '@firebase/firestore'

export default {
  name: 'EditCurrentRounds',
  components: {
    'd-select': Selector
  },
  data: () => {
    return {
      selector: {
        title: 'Select Type:',
        subtitle: 'Types',
        items: ["other", "bfg", "smss", "vegas", "mbWed", "t4g"],
        selected: null,
        multiple: false,
      },
      showDatePicker: false,
      scoresDialog: false,
      scoresKey: null,
      typeDialog: false,
      updateKey: null,
      deleteDialog: false,
      deleteKey: null,
      type: null,
      showDate: moment().format('YYYY-MM-DD'),
      types: ["other", "bfg", "smss", "vegas", "mbWed", "t4g"],
      offRounds: null,
      rounds: {},
      offLive: null,
      liveRounds: {},
    }
  },
  computed: {
    
  },
  methods: {
    showScoresDialog(key) {
      this.updateKey = key
      this.scoresDialog = true
    },
    getType(key) {
      this.updateKey = key
      this.selector.selected = this.rounds[key].type
      this.typeDialog = true
    },
    setType(type) {
      this.rounds[this.updateKey].type = type
      this.selector.selected = type
      this.updateRound([this.updateKey])
    },
    changeStatus(key) {
      (this.rounds[key].status == 'active') ? this.rounds[key].status = 'end' : this.rounds[key].status = 'active'
      this.updateRound(key)
    },
    async updateRound(key) {
      await setDoc(doc(roundRef, key), this.rounds[key], {merge: true})
      this.updateKey = null
      this.scoresDialog = false
    },
    confirmDelete(key) {
      this.deleteKey = key
      this.deleteDialog = true
    },
    async removeRound() {
      await deleteDoc(doc(roundRef,this.deleteKey))
      delete this.rounds[this.deleteKey]
      this.deleteKey = null
      this.deleteDialog = false
    },
    async getRounds(d) {
      getDocs(query(roundRef,where('iso', '==', d))).then(docs => {
        let r = {}
        docs.forEach(doc => {
          r[doc.id] = doc.data()
        })
        this.rounds = r
      })
    }
  },
  watch: {
    showDate(d) {
      console.log(d);
      this.getRounds(d)
    }
  },
  created() {
    this.getRounds(moment().format('YYYY-MM-DD'))
  },
}
</script>