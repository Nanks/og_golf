<template>
  <v-container class="bg3">
    <v-dialog v-model="confirmDialog" scrollable persistent fullscreen>
        <v-card>
          <v-card-title>Round Info</v-card-title>

          <v-divider></v-divider>

          <v-card-actions class="d-flex justify-space-between px-6">
            <v-btn text color="error" @click="$router.go(-1)">Cancel</v-btn>
            <v-btn text color="primary" :loading="loader" @click.stop="setRound">Continue</v-btn>
          </v-card-actions>

          <v-divider></v-divider>

          <v-card-text>
            <v-row no-gutters justify="space-between">
              <v-col cols="11" class="title mb-2">Players</v-col>
              <v-col cols="1" class="mt-2 text-right" @click="selectPlayers"><v-icon>mdi-account-plus</v-icon></v-col>
            </v-row>
            <div>
              <v-chip v-for="(key, i) in playerSeed" :key="i" class="mr-2 mb-2 title" outlined close @click:close="removePlayer(key)">{{players[key].name}}</v-chip>
            </div> 
            <v-divider class="my-1"></v-divider>

            <v-row no-gutters justify="space-between">
              <v-col cols="11" class="title mb-2">Round Type</v-col>
              <v-col cols="1" v-if="newRound.type == 'other'" class=" mt-2 text-right" @click="showSelector('type')"><v-icon>mdi-pencil</v-icon></v-col>
            </v-row>
            <div class="text-capitalize wb--text title pl-2">{{newRound.type}}</div>
            <v-divider class="my-1"></v-divider>

            <v-row no-gutters justify="space-between">
              <v-col cols="11" class="title mb-2">Course</v-col>
              <v-col cols="1" v-if="newRound.type == 'other'" class=" mt-2 text-right" @click="showSelector('course')"><v-icon>mdi-pencil</v-icon></v-col>
            </v-row>
            <div class="text-capitalize wb--text title pl-2">{{newRound.course}}</div>
            <v-divider class="my-1"></v-divider>

            <v-row no-gutters justify="space-between">
              <v-col cols="11" class="title mb-2">Tees</v-col>
              <v-col cols="1" v-if="newRound.type == 'other'" class=" mt-2 text-right" @click="showSelector('tees')"><v-icon>mdi-pencil</v-icon></v-col>
            </v-row>
            <div class="text-capitalize wb--text title pl-2">{{newRound.tees}}</div>
            <v-divider class="my-1"></v-divider>
            
            <div v-if="user.admin == 'super'">
              <v-row no-gutters justify="space-between">
                <v-col cols="11" class="title mb-2">Side Game</v-col>
                <v-col cols="1" class=" mt-2 text-right" @click="showSelector('side')"><v-icon>mdi-pencil</v-icon></v-col>
              </v-row>
              <div class="text-capitalize wb--text title pl-2">{{newRound.sideGame.game}}</div>
              <v-divider class="my-1"></v-divider>
            </div>

        </v-card-text>

      </v-card>
    </v-dialog>

    <v-dialog :value="playersDialog" scrollable persistent fullscreen>
      <v-card>
        <v-card-title>Select Players:</v-card-title>
        <div class="pa-2">
          <!-- <v-chip v-for="(key, i) in playerSeed" :key="i" class="mr-2 mb-2 title" outlined close @click:close="removePlayer(key)">{{players[key].name}}</v-chip> -->
        </div>
        <v-divider class="my-2"></v-divider>
        <v-card-actions class="py-0">
          <v-row no-gutters justify="end">
            <v-btn text color="primary" class="mr-2" @click="playersDialog = false">continue</v-btn>
          </v-row>
        </v-card-actions>
        <v-divider class="my-2"></v-divider>
        <v-card-text>
          <div v-for="player in players_" :key="player.value">
            <div v-ripple="{ center: true, class: 'primary--text' }" class="d-flex justify-space-between" @click="addPlayer(player.value)">
              <div class="my-2 title" :class="{'primary--text': playerSeed.includes(player.value)}">{{player.text}}</div>
              <div v-if="playerSeed.includes(player.value)" class="pt-3"><v-icon color="primary">mdi-check</v-icon></div>
            </div>
            <v-divider class="my-2"></v-divider>
          </div>
        </v-card-text> 
      </v-card>
    </v-dialog>

    <v-dialog :value="selector.show" scrollable persistent fullscreen>
      <d-select :data="selector" @clicked="setSelected" @closer="selector.show = false" />
    </v-dialog>


  </v-container>
</template>

<script>
import moment from 'moment'
import _ from 'lodash'
import { fs, roundRef, playerRef, calRef } from '@/db'
import { getDocs, orderBy, where, query, writeBatch, doc } from 'firebase/firestore'
import { mixin } from '@/js/mixin'
import Selector from '@/components/Selector'

export default {
  name: 'NewRound',
  mixins: [mixin],
  components: {
    'd-select': Selector,
  },
  data() {
    return {
      selector: {
        show: false,
        type: null,
        multiple: false,
        title: null,
        subtitle: null,
        selected: null,
        items: [],
      },
      currentRoundDialog: false,
      currentRoundKey: null,
      newRound: {
        type: 'other',
        date: moment().format('YYYY/MM/DD'),
        iso: moment().format('YYYY-MM-DD'),
        course: 'Elks',
        tees: 'Blue',
        status: 'active',
        sideGame: {game: null, worth: 0.25, mult: 1, key: null},
      },
      players: {},
      players_: [],
      activeRounds:{},
      liveTypes: [],
      playerSeed: [],
      sideGames: ["Umbrella", "Vegas"],
      playersDialog: false,
      confirmDialog: true,
      typeDialog: false,
      courseDisabled: false,
      loader: false,
      active: false,
    }
  },
  computed: {
    user() {
      return this.$store.getters.getUser
    },
    currentRounds() {
      return this.$store.getters.getCurrentRounds
    },
    courses() {
      return this.$store.getters.getCourses
    },
  },
  methods: {
    async getPlayers() {
      let playersByType = []
      let players
      if (this.newRound.type == 'other') {
        players = await getDocs(query(playerRef, orderBy('lname')))
      }
      else {
        players = await getDocs(query(playerRef, where('groups', 'array-contains', this.newRound.type),orderBy('lname')))
      }
      players.docs.forEach(player => {
        playersByType.push({text: player.data().name, value: player.id})
      })
      
      return playersByType
    },
    async selectPlayers() {
      let p = await this.getPlayers()
      this.players_ = p
      this.playersDialog = true
    },
    showSelector(type) {
      switch (type) {
        case 'course':
          this.selector = { show: true, type:'course', multiple: false, title: 'Select Course:', subtitle: 'Courses:', selected: this.newRound.course, items: Object.keys(this.courses) }
          break;
        case 'tees':
          this.selector = { show: true, type:'tees', multiple: false, title: 'Select Tees:', subtitle: 'Tees:', selected: this.newRound.tees, items: Object.keys(this.courses[this.newRound.course]) }
          break;
        case 'side':
          this.selector = { show: true, type:'side', multiple: false, title: 'Select Side Game:', subtitle: 'Side Games:', selected: this.newRound.sideGame.name, items: this.sideGames }
          break;
        case 'type':
          this.selector = { show: true, type:'type', multiple: false, title: 'Select Round Type:', subtitle: 'Types:', selected: this.newRound.type, items: this.getTypes() }
          break;
        
        default:
          break;
      }
    },
    setSelected(value) {
      if (this.selector.multiple) {
        console.log(value);
      } else {
        (this.selector.type == 'side') ? this.newRound.sideGame.game = value : this.newRound[this.selector.type] = value
        this.selector.selected = value
        if (this.selector.type == 'course') this.newRound.tees = (value == 'Elks') ? 'Blue' : 'White'
        
      }
    },
    addPlayer(key) {
      if (!this.playerSeed.includes(key)) {
        this.playerSeed.push(key) 
      } else {
        this.playerSeed.splice(this.playerSeed.indexOf(key),1)
      }
    },
    removePlayer(key) {
      this.playerSeed.splice(this.playerSeed.indexOf(key),1)
    },
    setCourse(value) {
      this.newRound.tees = (value == 'Elks') ? 'Blue' : 'Three'
      this.newRound.course = value
    },
    setTees(value) {
      this.newRound.tees = value
    },
    setSideGame(game) {
      if (this.newRound.sideGame.game == game) {
        this.newRound.sideGame.worth = 0.25
        this.newRound.sideGame.game = null
      } else {
        this.newRound.sideGame.worth = (game == 'Vegas') ? 0.05 : 0.25
        this.newRound.sideGame.game = game
      }
      
    },
    getTypes() {
      let types = [
        { text: 'Other', value: 'other'}
      ]
      let allTypes = [
        { text: 'Vegas', value: 'vegas' },
        { text: 'SM$S', value: 'smss' },
        { text: 'theBFG', value: 'bfg' },
        { text: 'Aftermath', value: 'mbWed' },
        { text: 'T4G', value: 't4g' },
      ]
      allTypes.forEach(type => {
        if (this.user.groups.includes(type.value) && this.newRound.type == type.value) {
          types.push({ text: type.text,value: type.value })
          this.newRound.type = type.value
          this.courseDisabled = true
        }
      })
      return types
    }, 
    async setRound() {
      this.loader = true
      if (!this.active) {
        let batch = writeBatch(fs)
        let roundKeys = this.playerSeed.map(() => {
          let d = doc(roundRef)
          return d.id
        })
        // console.log(roundKeys);
        if (this.newRound.sideGame.game) {
          let doc = fs.collection('sideGames').doc().id
          this.newRound.sideGame.key = doc
          batch.set(fs.collection('sideGames').doc(doc), {results: {}, points: {}, money: {}})
        } 
        let sideGameResults = {}
        let currentRounds = {}
        let indexes = await this.getIndexes(this.playerSeed)
        this.playerSeed.forEach((key, i) => {
          currentRounds[roundKeys[i]] = {
            ...this.newRound,
            sideGameResults, 
            name: this.players[key].name, 
            playerKey: key, 
            index: indexes[key], 
            scores: [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0], 
            roundKeys 
          }
        })
        this.$store.dispatch('setCurrentRounds', currentRounds)
        console.log(currentRounds);
        
        for (let id in currentRounds) {
          batch.set(doc(roundRef, id), currentRounds[id])
        }
        await batch.commit()
        this.loader = false
        console.log('round started', currentRounds); 
        this.$router.push('/scorecard')
      } 
    },
    async getIndexes(keys) {
      let indexes = {}
      for (let key of keys) {
        let index = (this.newRound.type == 'vegas' || this.newRound.type == 'mbWed') ? 
                    await this.getLeagueIndex(key, this.newRound.type) :
                    (Math.round(this.players[key].ghin * (this.courses[this.newRound.course][this.newRound.tees].slope / 113) + (this.courses[this.newRound.course][this.newRound.tees].rating - _.sum(this.courses[this.newRound.course][this.newRound.tees].pars))))
        indexes[key] = index
      }
      return(indexes)
    },
  },
  async created() {
    if (this.currentRounds) {
      this.$router.push('/scorecard/')
    } else {
      let docs = await getDocs(query(playerRef, orderBy('lname')))
      this.players = {}
      docs.forEach(player => {
        this.players[player.id] = player.data()
      })
      this.playerSeed.push(this.user.playerKey)
      let cals = await getDocs(query(calRef, where('iso', '==', moment().format('YYYY-MM-DD'))))
      cals.docs.forEach(cal => {
        console.log(this.user.groups.includes(cal.data().type))
        console.log(this.user.groups, cal.data().type)
        if (this.user.groups.includes(cal.data().type)) {
          let live = cal.data()
          //this.playerSeed = (this.user[live.type].group) ? this.user[live.type].group : this.playerSeed
          this.newRound.course = live.course
          this.newRound.tees = live.tees
          this.newRound.type = live.type
        }
      })
    }
  },

}
</script>

<style>

</style>