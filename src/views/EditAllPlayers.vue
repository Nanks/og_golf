<template>
  <v-container id="edit-current-rounds" class="bg2">
    <div>Players</div>
    <div v-for="(player) in playerMoney" :key="player.key">
      <v-card v-if="player.groups.includes(update.group)" class="mb-2">
        <v-card-title class="py-2">
          <v-row class="d-flex justify-space-between pa-0">
            <v-col cols="9" class="py-1" @click="showHandy(player.key)">{{player.name}}</v-col>
            <v-col class="text-right py-1"><v-icon @click="editMoney(player.key)">mdi-cash</v-icon></v-col>
          </v-row>
        </v-card-title>
        <v-card-text class="pb-2">
          <v-expansion-panels>
            <v-expansion-panel v-for="(data, group) in player.descr" :key="group" class="mb-2">
              <v-expansion-panel-header>
                <div>{{group}}: ${{player.totals[group]}}</div>
              </v-expansion-panel-header>
              <v-expansion-panel-content>
                <div v-for="trans in data" :key="trans.timestamp" class="px-4">
                  <div class="overline grey--text">{{trans.timestamp}}</div>
                  <div class="body-2 mb-">{{trans.comment}}: ${{trans.amount}}</div>
                  <v-divider></v-divider>
                </div>
              </v-expansion-panel-content>
            </v-expansion-panel>
          </v-expansion-panels>
        </v-card-text>
      </v-card>
    </div>

    <v-overlay v-model="editDialog">
      <v-card v-if="updateKey">
        <v-card-text>
          <div class="headline pa-2">{{players[updateKey].name}}</div>
          <v-text-field outlined dense v-model.number="update.amount" label="Amount" type="number"></v-text-field>
          <v-textarea outlined v-model="update.comment" label="Comment"></v-textarea>
          <v-select outlined dense hide-details label="Type" v-model="update.group" :items="types"></v-select>
        </v-card-text>
        <v-card-actions>
          <v-row class="d-flex justify-end">
            <v-btn text color="error" @click="editDialog = false">cancel</v-btn>
            <v-btn text color="primary" @click="updatePlayer">update</v-btn>
          </v-row>
        </v-card-actions>
      </v-card>
    </v-overlay>
      
  </v-container>
</template>

<script>
import {mixin} from '@/js/mixin'
import moment from 'moment'
import _ from 'lodash'
import { fs } from '@/db'
import { updateDoc, doc, getDocs, query } from '@firebase/firestore'

export default {
  name: 'EditAllPlayers',
  mixins: [mixin],
  data: () => {
    return {
      editDialog: false,
      updateKey: null,
      update: {
        amount: -150,
        group: 'vegas',
        comment: '2025 League Fees',
      },
      types: ["other", "bfg", "smss", "vegas", "mbWed","t4g"],
      players: {},
    }
  },
  computed: {
    playerMoney() {
      let pm = []
      for (let player in this.players) {
        let descr = _.groupBy(this.players[player].money, 'group')
        let totals = {}
        for (let g in descr) {
          totals[g] = _.sumBy(descr[g], 'amount')
        }
        pm.push({key: player, name: this.players[player].name, groups: this.players[player].groups, descr, totals})
      }
      return pm
    }
  },
  methods: {
    editMoney(key) {
      this.updateKey = key
      this.editDialog = true
    },
    updatePlayer() {
      let update = this.update
      update.timestamp = moment().format()
      if (this.players[this.updateKey].money) {
        this.players[this.updateKey].money.push(update)
      } else {
        this.players[this.updateKey].money = [update]
      }
      updateDoc(doc(fs, 'players',this.updateKey), {money: this.players[this.updateKey].money}).then(() => {
        this.updateKey = null
        this.editDialog = false
        this.getPlayers()
      })
    },
    showHandy(key) {
      this.getLeagueIndex(key, 'vegas').then(console.log)
    },
    async getPlayers() {
      let players = await getDocs(query(fs, 'players', orderBy('lname')))
      this.players = {}
      players.forEach(player => {
        this.players[player.id] = player.data()
      })
    }
  },
  async created() {
    this.getPlayers()
  }

}
</script>