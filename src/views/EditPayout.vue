<template>
  <v-container id="edit-payout" class="bg2">
    <v-card>
      <v-card-title :class="{bfg: type == 'bfg', smss: type == 'smss', vegas: type == 'vegas', t4g: type == 't4g'}" v-html="cardTitle"></v-card-title>
      <v-card-text>
        <template v-for="key in sortCalendar">
          <v-list-item :key="key" @click="getPayout(type, key)">
            <v-list-item-avatar>
              <v-icon>{{getCalendar[type][key].status}}</v-icon>
            </v-list-item-avatar>
            <v-list-item-content>
              <v-list-item-title>{{key}} - {{getCalendar[type][key].course}} - {{getCalendar[type][key].tees}} Tees</v-list-item-title>
              <v-list-item-subtitle>
                <span v-for="(game,i) in getCalendar[type][key].game" :key="i + game">{{game}}<span v-if="i < getCalendar[type][key].game.length - 1"> - </span></span>
              </v-list-item-subtitle>
              <div v-if="getCalendar[type][key].payout" class="caption">
                <div v-for="(p, s) in getCalendar[type][key].payout" :key="s">
                  <div v-for="n in p" :key="n.name">
                    <div v-if="n.money">{{s}}: {{n.name}} - ${{n.money}}</div>
                  </div>
                </div>
              </div>
            </v-list-item-content>
          </v-list-item> 
          <v-divider :key="key + 'd' "></v-divider>
        </template>
      </v-card-text>
    </v-card>
      
  </v-container>
</template>

<script>
import moment from 'moment'
import {mixin} from '@/js/mixin'
//import _ from 'lodash'

export default {
  name: 'PastRounds',
  mixins: [mixin],
  data: () => {
    return {
      
    }
  },
  computed: {
    getCalendar() {
      return this.$store.getters.getCalendar
    },
    sortCalendar() {
      return Object.keys(this.getCalendar[this.type]).sort()
    },
    type() {
      return this.$route.params.type
    },
    year() {
      return moment().format('YYYY')
    },
    cardTitle() {
      if (this.type == 'bfg') {
        return '<span class="bfg-font"><span class="body-1">the</span>BFG</span>' 
      } else if (this.type == 'smss') {
        return '<span class="smss-font">SM$S</span>'
      } else if (this.type == 'vegas') {
        return '<span class="vegas-font black--text">Vegas</span>'
      } else if (this.type == 't4g') {
        return '<span class="t4g-font black--text">T4G</span>'
      } else {
        return 'Past Rounds'
      }
    }
  },
  methods: {
    async getPayout(type, date) {
      await this.calcPayout(date, type)
    }
  }
}
</script>