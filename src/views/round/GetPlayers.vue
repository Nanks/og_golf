<template>
    <v-container fluid class="get-players pa-0 mt-4 bg">
      <v-row no-gutters justify="center">
        <v-col  cols="10" sm="6">
          <v-card>
            <v-card-title>Players</v-card-title>
            <v-divider></v-divider>
            <v-card-text>
              <v-chip close small v-for="(p, i) in playerSeed" :key="p" color="primary" class="mb-1 mr-1" @click:close="playerSeed.splice(i,1)">{{(players[p]) ? players[p].lname : null}}</v-chip>
            </v-card-text>
            <v-divider></v-divider>
            <v-card-actions class="d-flex justify-space-between px-6">
              <v-btn text color="error" @click="cancelRound">Cancel</v-btn>
              <v-btn v-if="playerSeed.length > 0" text color="primary" @click="setPlayers">Continue</v-btn>
            </v-card-actions>
            <v-divider></v-divider>
            <v-card-text>
              <v-list class="scroll bg3">
                <template v-for="p in playersByType">
                  <v-list-item v-if="!playerSeed.includes(p[0])" :key="p[0]" @click="playerSeed.push(p[0])">
                    <v-list-item-title>{{p[1].name}}</v-list-item-title>
                  </v-list-item>
                </template>
              </v-list>
            </v-card-text>
          </v-card>
          
        </v-col>
      </v-row>
    </v-container>
</template>

<script>
import { playerRef, fs } from '@/db'
//import _ from 'lodash'

export default {
  name: 'NewRound',
  data() {
    return {
      players: {},
      playerSeed: [],
      playersByType: [],
    }
  },
  computed: {
    user() {
      return this.$store.getters.getUser
    },
    roundSeed() {
      return this.$store.getters.getRoundSeed
    },
    fullPlayerSeed() {
      let fps = []
      this.playerSeed.forEach(key => {
        fps.push({...this.roundSeed, name: this.players[key].name, playerKey: key, status: 'active', scores: this.scoreSeed()})
      })
      return fps
    }
  },
  methods: {
    cancelRound() {
      this.$store.dispatch('setCurrentRounds', null)
      this.$store.dispatch('setRoundSeed', null)
      this.$router.replace('/')
    },
    setPlayers() {
      this.$store.dispatch('setOverlay', 'Getting scorecard')
      let keys = []
      let currentRounds = {}
      this.fullPlayerSeed.forEach((seed, i) => {
        fs.collection('test').add(seed).then(round => {
          keys.push(round.id)
          currentRounds[round.id] = seed
          if (i == this.fullPlayerSeed.length - 1) {
            keys.forEach((key, k) => {
              currentRounds[key].roundKeys = keys
              fs.collection('test').doc(key).update({roundKeys: keys}).then(() => {
                if (k == keys.length - 1) {
                  this.$store.dispatch('setOverlay', null)
                  console.log('rounds started', currentRounds); 
                  this.$router.push('/scorecard')
                }
              })
            })
          }
        })
      })
    },
    isSeedType(player) {
      if (this.roundSeed.type == 'smss') {
        return (player.smss.active)
      } else if (this.roundSeed.type == 'vegas') {
        return (player.vegas[this.roundSeed.course].active)
      } else {
        return true
      }
    },
    scoreSeed() {
      let s = []
      for (let i = 0; i < 18; i++) {
        s.push(0)
      }
      return s
    }
  },
  created() {
    this.$store.dispatch('setOverlay', 'Getting player list')
    this.$store.dispatch('setLayout', 'full-layout')
    this.playerSeed.push(this.user.playerKey);
    playerRef.orderBy('lname').get().then(players => {
      players.forEach(player => {
        this.players[player.id] = player.data()
        if (this.isSeedType(player.data())) this.playersByType.push([player.id, player.data()])
      })
      this.$store.dispatch('setOverlay', null)
    })
  }
}
</script>