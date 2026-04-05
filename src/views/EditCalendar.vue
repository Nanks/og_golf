<template>
  <v-container id="edit-calendar" class="bg2">
    <v-row no-gutters justify="center">
      <v-col xs="12" sm="8">
        <v-form v-if="form">
          <div class="d-flex justify-end">
            <v-btn text color="error" @click="$router.go(-1)">cancel</v-btn>
            <v-btn v-if="eKey" text color="error" @click="setConfirm('iso')">delete</v-btn>
            <v-btn text color="primary" @click="updateWeek">Update</v-btn>
          </div>
          <v-text-field outlined dense readonly label="Type" :value="type"></v-text-field>
          <v-text-field outlined dense readonly :value="form.iso" color="primary" label="Date"></v-text-field>
          <v-text-field outlined dense readonly label="Course" :value="form.course" append-outer-icon="mdi-pencil" @click:append-outer="showSelector('course')"></v-text-field>
          <v-text-field outlined dense readonly label="Tees" :value="form.tees" append-outer-icon="mdi-pencil" @click:append-outer="showSelector('tees')"></v-text-field>
          <v-text-field v-if="isLeague()" outlined dense readonly label="Game" :value="form.game" append-outer-icon="mdi-pencil" @click:append-outer="showSelector('lGames')"></v-text-field>
          <v-text-field v-if="!isLeague()" outlined dense readonly label="Games" :value="form.game" append-outer-icon="mdi-pencil" @click:append-outer="showSelector('gGames')"></v-text-field>
          <v-text-field outlined dense readonly label="BBB Keys" v-if="!isLeague() && form.game.includes('Blind Best Ball')" :value="form.bbbKeys" append-outer-icon="mdi-delete" @click:append-outer="setConfirm('bbb')"></v-text-field>
          <v-text-field v-if="type == 'vegas'" outlined dense readonly label="ddHole" :value="form.ddHole" append-outer-icon="mdi-pencil" @click:append-outer="showSelector('ddHole')"></v-text-field>
          <v-text-field v-if="isLeague()" outlined dense readonly label="Money" :value="form.money" append-outer-icon="mdi-pencil" @click:append-outer="showSelector('money')"></v-text-field>
          <v-text-field v-if="!isLeague()" outlined dense readonly label="$ per Player" :value="form.per" append-outer-icon="mdi-pencil" @click:append-outer="showSelector('per')"></v-text-field>
          <v-text-field v-if="!isLeague()" outlined dense readonly label="Holes" :value="form.holes" append-outer-icon="mdi-pencil" @click:append-outer="showSelector('holes')"></v-text-field>
          <v-text-field outlined dense readonly label="Status" :value="form.status" append-outer-icon="mdi-pencil" @click:append-outer="showSelector('status')"></v-text-field>
        </v-form>
      </v-col>
    </v-row>

    <v-dialog :value="selector.show" fullscreen persistent scrollable>
      <d-select :data="selector" @clicked="setSelected" @closer="selector.show = false" />
    </v-dialog>

    <v-overlay v-model="dateDialog">
      <v-date-picker v-model="form.iso" :events="events">
        <v-spacer></v-spacer>
        <v-btn text color="error" @click="$router.go(-1)">cancel</v-btn>
        <!-- <v-btn v-if="mode == 'edit'" text color="primary" @click="dateDialog = false">edit</v-btn> -->
        <v-btn text color="primary" @click="dateDialog = false">add</v-btn>
      </v-date-picker>
    </v-overlay>

    <v-overlay v-model="showConfirm">
      <v-card>
        <v-card-text>
          {{ confirm[0] }}
        </v-card-text>
        <v-card-actions>
          <v-row class="d-flex justify-end">
            <v-btn text color="error" @click="showConfirm = null">{{ confirm[2] }}</v-btn>
            <v-btn text color="primary" @click="handleConfirm">{{ confirm[1] }}</v-btn>
          </v-row>
        </v-card-actions>
      </v-card>
    </v-overlay>




  </v-container>
</template>

<script>
import Selector from '@/components/Selector'
import { mixin } from '@/js/mixin'
import _ from 'lodash'
import moment from 'moment'
import { fs } from '@/db'
import { doc, collection, query, where, setDoc, addDoc, deleteDoc, getDocs } from 'firebase/firestore'
import router from '../router'

export default {
  name: 'EditCalendar',
  mixins: [mixin],
  components: {
    'd-select': Selector,
  },
  data: () => {
    return {
      showConfirm: false,
      selector: {
        show: false,
        type: null,
        multiple: false,
        title: null,
        subtitle: null,
        selected: null,
        items: [],
      },
      confirm: ['', 'Yes', 'No', ''],
      dateDialog: false,
      events: [],
      eKey: null,
      form: {
        iso: moment().format('YYYY-MM-DD'),
        course: 'Elks',
        tees: 'Blue',
        game: [],
        status: null,
        ddHole: [],
        type: 'other',
        money: 1
      },
      leagueGames: ['Stroke Play', 'Chicago Points'],
      groupGames: ['Net Score', 'Gross Score', 'Blind Best Ball', 'Chicago Points', 'Modified Chicago', 'Net Skins', 'Gross Skins', 'Deuce Pot'],
      status: [
          { text: 'Clear Status', value: null },
          { text: 'Complete', value: 'mdi-check-bold' },
          { text: 'Handicap', value: 'mdi-alpha-h-circle-outline' },
          { text: 'Practice', value: 'mdi-alpha-p-circle-outline' },
          { text: 'Virus', value: 'mdi-virus-outline' },
          { text: 'Rain', value: 'mdi-weather-pouring' },
          { text: 'Snow', value: 'mdi-weather-snowy-heavy' },
          { text: 'Cancelled', value: 'mdi-cancel' },
        ],
      ddHole: [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18],
      per: [10,20],
      holes: [9,18],
      money: [0,1,2,3],
      x: 0,
    }
  },
  computed: {
    key() {
      return this.$route.params.key
    },
    year() {
      return this.$route.params.year || moment().format('YYYY')
    },
    type() {
      return this.$route.params.type
    },
    courses() {
      return this.$store.getters.getCourses
    },
    courseList() {
      return Object.keys(this.courses)
    },
    teeList() {
      return Object.keys(this.courses[this.form.course])
    }
  },
  methods: {
    isLeague() {
      return (this.type == 'vegas' || this.type == 'mbWed')
    },
    async getCal(k) {
      let calDocs = await getDocs(query(collection(fs, 'years', this.year, 'calendar'), where('type', '==', this.type)))
      calDocs.forEach(d => {
        if (d.id == k) {
          let c = d.data()
          this.eKey = d.id
          this.form = c
        }
        this.events.push(d.data().iso)
      })
      if (!k) this.dateDialog = true
    },
    showSelector(type) {
      switch (type) {
        case 'course':
          this.selector = { show: true, type, multiple: false, title: 'Select Course:', subtitle: 'Courses:', selected: this.form.course, items: this.courseList }
          break;
        case 'tees':
          this.selector = { show: true, type, multiple: false, title: 'Select Tees:', subtitle: 'Tees:', selected: this.form.tees, items: this.teeList }
          break;
        case 'lGames':
          this.selector = { show: true, type: 'game', multiple: true, title: 'Select League Game:', subtitle: 'Games:', selected: this.form.game, items: this.leagueGames }
          break;
        case 'gGames':
          this.selector = { show: true, type: 'game', multiple: true, title: 'Select Games:', subtitle: 'Games:', selected: this.form.game, items: this.groupGames }
          break;
        case 'ddHole':
          this.selector = { show: true, type, multiple: true, title: 'Select Double Holes:', subtitle: 'holes:', selected: this.form.ddHole, items: this.ddHole }
          break;
        case 'money':
          this.selector = { show: true, type, multiple: false, title: 'Select Money Multiplier:', subtitle: 'Multiplier:', selected: this.form.money, items: this.money }
          break;
        case 'per':
          this.selector = { show: true, type, multiple: false, title: 'Select $ per Player:', subtitle: 'Amounts:', selected: this.form.per, items: this.per }
          break;
        case 'holes':
          this.selector = { show: true, type, multiple: false, title: 'Select # of Holes:', subtitle: 'Holes:', selected: this.form.holes, items: this.holes }
          break;
        case 'status':
          this.selector = { show: true, type, multiple: false, title: 'Select Status:', subtitle: 'Status:', selected: this.form.status, items: this.status }
          break;
        default:
          break;
      }
    },
    setSelected(value) {
      let v = (value.text) ? value.value : value
      if (this.selector.multiple) {
        let array = (!this.form[this.selector.type]) ? [] : this.form[this.selector.type]
        if (array.includes(v)) {
          array.splice(array.indexOf(v), 1)
        } else {
          array.push(v)
        }
        this.form[this.selector.type] = array
        this.selector.selected = array
      } else {
        this.form[this.selector.type] = v
        if (this.selector.type == 'course') this.form.tees = (v == 'Elks') ? 'Blue' : 'White'
        this.selector.selected = v
      }
      
    },
    async updateWeek() {
      this.form.year = (!this.form.year) ? this.form.iso.substring(0 ,4) : this.form.year
      this.form.type = this.type
      let cRef = collection(fs, 'years', this.form.year, 'calendar')
      if (this.key) { 
        let yearlong = await this.updateLeague(this.form)  
        await setDoc(doc(cRef, this.key), {...this.form, yearlong})
      } else {
        await addDoc(cRef, this.form)
      }
      router.push({path: '/calendar/' + this.type + '/' + this.form.year})
    },
    setConfirm(t) {
      if (t == 'iso') this.confirm[0] = 'Are you sure you want to delete this calendar event?'
      if (t == 'bbb') this.confirm[0] = 'Are you sure you want to reset the BBB keys?'
      this.confirm[3] = t
      this.showConfirm = true
      console.log(t, this.showConfirm);
    },
    async handleConfirm() {
      if (this.confirm[3] == 'bbb') {
        delete this.form.bbbKeys
        this.showConfirm = false
      }
      if (this.confirm[3] == 'iso') {
        let cRef = collection(fs, 'years', this.year, 'calendar')
        await deleteDoc(doc(cRef, this.eKey))
        router.push({path: '/calendar/' + this.type + '/' + this.year})
      }
      
    },
  },
  async created() {
    if (this.type == 'mbWed') {
      this.form.course = 'Meadowbrook'
      this.form.tees = 'Three'
    }
    await this.getCal(this.key)
  }
}
</script>