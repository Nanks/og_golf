<template>
  <v-container id="players" class="bg3" v-if="showPlayers">
    <template>
      <v-container>
        <v-row justify="end" class="pa-2">
          <v-btn text color="accent" @click.stop="addPlayerDialog = true">add</v-btn>
          <v-btn text color="primary" @click="$router.go(-1)">close</v-btn>
        </v-row>
      </v-container>
      <v-container>
        <v-row>
          <v-col cols="6" class="py-0">Name</v-col>
          <v-col cols="3" class="py-0 d-flex justify-end" v-if="type == 'vegas' || type == 'mbWed'">League</v-col>
          <v-col cols="3" class="py-0 d-flex justify-end">GHIN</v-col>
        </v-row>
        <!-- <v-divider></v-divider> -->
        <v-row v-for="(player, i) in players" :key="player.id" v-if="player.groups.includes(type)">
          <v-col cols="6" class="py-1">{{player.name}}</v-col>
          <v-col cols="3" class="py-1 d-flex justify-end" @click="showStats(i)" v-if="type == 'vegas' || type == 'mbWed'">{{ player.handy.toFixed(3) }}</v-col>
          <v-col cols="3" class="py-1 d-flex justify-end" @click="setGhin(i)">{{ player.ghin }}</v-col>
        </v-row>
      </v-container>
    </template>

  <v-dialog v-model="addPlayerDialog" scrollable fullscreen hide-overlay transition="dialog-bottom-transition">
    <v-card>
      <v-form ref="addPlayer" class="pa-4">
        <v-container>
          <v-row>
            <v-text-field placeholder="First Name" :error="fNameError" :error-messages="fNameError" :disabled="disabled" dense color="primary" class="text-capitalize" v-model="addFname" required></v-text-field>
          </v-row>
          <v-row>
            <v-text-field placeholder="Last Name" :error="lNameError" :error-messages="lNameError" :disabled="disabled" dense color="primary" class="text-capitalize"  v-model="addLname" required></v-text-field>
          </v-row>
          <v-row>
            <v-col cols="8">
              <v-text-field placeholder="Phone Number" dense color="primary" class="text-capitalize"  v-model="addPhone"></v-text-field>
            </v-col>
            <v-col cols="4">
              <v-text-field placeholder="GHIN Index" type="number" dense color="primary" v-model="addGhin" required></v-text-field>
            </v-col>
          </v-row>

          <div class="d-flex justify-space-around">
            <v-chip-group multiple v-model="addGroups" active-class="primary--text">
              <v-chip v-for="group in groups" :key="group" :disabled="selectGroup(group)" :value="group" filter class="px-4" v-if="type == group">{{group}}</v-chip>
            </v-chip-group>
          </div>
          <v-btn text color="error" class="mr-4" @click.stop="cancelForm">Cancel</v-btn>
          <v-btn color="primary" @click="addGroup">{{dbType}}</v-btn>
        </v-container>
      </v-form>
      
      <v-divider></v-divider>
      <v-list>
        <template v-for="(player, id) in players">
          <v-list-item v-if="!player.groups.includes(type)  && searchPlayer(id)" @click="selectPlayer(id)" :key="id">
            <v-list-item-title>{{player.name}}</v-list-item-title>
          </v-list-item>
        </template>
      </v-list>
    </v-card>
  </v-dialog>

  <v-dialog v-model="updateGhinDialog" hide-overlay transition="dialog-bottom-transition">
    <v-card class="bg3">
        <v-card-title class="d-flex justify-space-between">
            <span>{{ playerGhin.name }} </span>
            <span>{{ playerGhin.oldGhin.toFixed(3) }}</span>
        </v-card-title>
        <v-card-text>
          <v-text-field placeholder="GHIN Index" type="number" dense color="primary" v-model="playerGhin.newGhin"></v-text-field>
        </v-card-text>
        <v-card-actions class="d-flex justify-end">
          <v-btn text color="error" class="mr-4" @click.stop="updateGhinDialog = false">Cancel</v-btn>
          <v-btn color="primary" @click="updateGhin">Update</v-btn>
        </v-card-actions>
    </v-card>
  </v-dialog>

    <v-dialog content-class="mx-0" v-model="statsDialog" persistent max-width="400px">
      <v-card class="bg3">
        <v-card-title class="d-flex justify-space-between">
            <span>{{ playerStats.name }} </span>
            <span>{{ playerStats.handy.toFixed(3) }}</span>
        </v-card-title>
        <v-card-text class="px-1">
          <v-simple-table dense>
            <thead>
              <tr>
                <th>Wk</th>
                <th>Date</th>
                <th>Tot</th>
                <th>Adj</th>
                <th>Index</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(round, i) in playerStats.rounds" :key="round.id" :class="{'primary--text': i < 4}">
                <td>{{ round.round_week }}</td>
                <td>{{ round.round_date }}</td> 
                <td>{{ round.round_total }}</td>
                <td>{{ round.round_adj }}</td>
                <td>{{ round.round_index.toFixed(3) }}</td>
              </tr>
            </tbody>
          </v-simple-table>
        </v-card-text>
        <v-divider></v-divider>
        <v-card-actions>
          <v-row no-gutters justify="end">
            <v-btn text color="primary" @click.stop="statsDialog = false">close</v-btn>
          </v-row>
        </v-card-actions>
      </v-card>
    </v-dialog>

  </v-container>
  
</template>

<script>
import {mixin} from '@/js/mixin'
import { playerRef, fs } from '@/db'
import { updateDoc, doc, setDoc, getDocs, query, orderBy } from 'firebase/firestore'

export default {
  name: 'Players',
  mixins: [mixin],
  data: () => {
    return {
      players: [],
      playerStats: {name: null, handy: 0, rounds:[]},
      playerGhin: {name: null, oldGhin: 0, newGhin: 0, key: null, i: -1},
      showPlayers: false,
      addPlayerDialog: false,
      statsDialog: false,
      updateGhinDialog: false,
      disabled: false,
      ghinDisabled: true,
      addFname: null,
      addLname: null,
      addPhone: '+1',
      addGhin: null,
      addID: null,
      addGroups: [],
      groups: ['vegas', 'smss', 'bfg', 'mbWed', 't4g'],
      fNameError: null,
      lNameError: null,
      x: 0,
      dbType: 'add',
    }
  },
  computed: {
    type() {
      return this.$route.params.type
    },
    user() {
      return this.$store.getters.getUser
    }
  },
  methods: {
    updatePlayer(i) {
      updateDoc(doc(fs, 'players',this.players[i].id), {groups: this.players[id].groups})
    },
    isType(type) {
      return (this.$route.params.type == type) ? true : false
    },
    setGhin(i) {
      let p = this.players[i]
      this.playerGhin = {name: p.name, oldGhin: p.ghin, newGhin: p.ghin, key: p.id, i: i}
      this.updateGhinDialog = true
    },
    async updateGhin(i) {
      await updateDoc(doc(fs, 'players', this.playerGhin.key), {ghin: Number(this.playerGhin.newGhin)})
      this.players[this.playerGhin.i].ghin = Number(this.playerGhin.newGhin)
      this.playerGhin = {name: null, oldGhin: 0, newGhin: 0, key: null, i: -1}
      this.updateGhinDialog = false
    },
    searchPlayer(id) {
      if (!this.addFname && !this.addLname) {
        return true
      } else {
        return ((this.addFname && this.players[id].fname.toUpperCase().indexOf(this.addFname.toUpperCase()) == 0) || (this.addLname && this.players[id].lname.toUpperCase().indexOf(this.addLname.toUpperCase()) == 0)) ? true : false
      }
    },
    cancelForm() {
      this.resetForm()
      this.addPlayerDialog = false
    },
    showStats(i) {
      this.playerStats = this.players[i]
      this.statsDialog = true
      console.log(i, this.players[i]);
    },
    selectPlayer(id) {
      console.log(this.players[id])
      this.addFname = this.players[id].fname
      this.addLname = this.players[id].lname
      this.addPhone = this.players[id].phone
      this.addGhin = this.players[id].ghin.toFixed(1)
      this.addGroups = this.players[id].groups
      this.addID = this.players[id].id
      this.disabled = true
      this.fNameError = null
      this.lNameError = null
      this.dbType = 'update'
      this.addPlayerDialog = true
    },
    resetForm() {
      this.addFname = null
      this.fNameError = null
      this.lNameError = null
      this.addLname = null
      this.addGhin = null
      this.addPhone = '+1'
      this.addID = null
      this.addGroups = []
      this.dbType = 'add'
      this.disabled = false
    },
    validate() {
      if (!this.addFname || this.addFname.length < 1) {
        this.fNameError = 'First Name cannot be blank'
        return false
      } else {

        this.fNameError = null
      }
      if (!this.addLname || this.addLname.length < 1) {
        this.lNameError = 'Last Name cannot be blank'
        return false
      } else {
        this.lNameError = null
      }
      if (!this.addGhin) {
        this.addGhin = 0
      }
      return true
    },
    addGroup() {
      if (this.validate()) {
        let data = {
          fname: this.addFname,
          lname: this.addLname,
          name: this.addFname + ' ' + this.addLname,
          phone: (!this.addPhone || this.addPhone.substring(0,2) != '+1') ? "+1" + this.addPhone : this.addPhone,
          ghin: Number(this.addGhin),
          groups: this.addGroups,
        }
        if (this.type == 'vegas' || this.type == 'mbWed') data[this.type] = {group: []}
        if (this.dbType == 'add') {
          data.uids = []
          let d = doc(playerRef)
          setDoc(d, data).then(() => { 
            this.cancelForm() 
            this.getPlayers()
          })
        } else {
          console.log(this.addID, data);
          
          updateDoc(doc(playerRef, this.addID), data).then(() => {
            this.cancelForm() 
            this.getPlayers()
          })
        }
        
      }
    },
    selectGroup(group) {
      return (this.user.admin == group || this.user.admin == 'super') ? false : true
    },
    async getPlayers() {
      let docs = await getDocs(query(playerRef, orderBy('lname')))
      let p = []
      await Promise.all(docs.docs.map(async doc => {
        let i = await this.getLeagueIndexData(doc.id, this.type)
        p.push({...doc.data(), ...i, id:doc.id})
      }))
      return(p)
    }
  },
  async created() { 
    this.$store.dispatch('setOverlay', 'Getting players...')
    let p = await this.getPlayers()
    this.players = p
    this.showPlayers = true
    this.$store.dispatch('setOverlay', null)
  }
}
</script>