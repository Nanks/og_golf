<template>
  <v-card class="mb-4">
    <v-card-title class="px-4 py-2">{{title}}</v-card-title>
    <v-card-text class="body-1 px-1">
      <template v-for="(round, i) in rankRounds">
        <v-row v-if="round.round.totals[2] > 0" no-gutters class="" :key="i" @click="onTap({round: round.round, cal: cal})">
          <v-col cols="1" class="condense align-self-center">{{round.rank}}</v-col>
          <v-col cols="7" class="pa-0 wb--text">{{round.round.name}}</v-col>
          <v-col cols="4" class="pa-0 text-right wb--text">{{styleScore(round.score)}}<span class="grey--text">({{(round.round.thru.true == 18) ? 'F' : round.round.thru.true}})</span></v-col>
        </v-row>
      </template>
    </v-card-text>
  </v-card>
</template>

<script>

export default {
  name: 'LScores',
  props: ['rounds', 'type', 'cal'],
  data: () => {
    return {

    }
  },
  computed: {
    // title() {
    //   return (this.type == 'gross') ? 'Gross Scores:' :
    //   (this.type == 'net') ? 'Net Scores:' :
    //   (this.type == 'birds') ? 'Birdie Wars:' :
    //   (this.type == 'chicago') ? 'Chicago Points:' :
    //   (this.type == 'modChicago') ? 'Modified Chicago:' : 
    //   'Total Scores:'
    // },
    // calendar() {
    //   return this.$store.getters.getCalendar
    // },
    rankRounds() {
      let n = 1
      let r = this.rounds.map((round, i) => {
        if (this.type == 'net' && this.cal.status == 'mdi-check-bold' && round.round.scores.indexOf(0) >=0) {
          round.rank = 'X'
          
        } else {
          if (this.rounds[i + 1] && round.score == this.rounds[i + 1].score) {
            round.rank = 'T' + String(n)
          } else if (this.rounds[i - 1] && round.score == this.rounds[i - 1].score) {
            round.rank = 'T' + String(n)
            n = i + 2
          } else {
            round.rank = n
            n++
          }
        }
        return round
      })
      return r   
    }
  },
  methods: {
    onTap(round) {
      this.$emit('clicked', round)
    },
    styleScore(s) {
      let score = (this.type == 'net' || this.type == 'chicago' || this.type == 'modChicago') ? (s%1 == 0) ? s : s.toFixed(3) : s
      return (this.type == 'net' || this.type == 'gross') ? 
        (s > 0) ? 
          '+' + String(score) : 
          (s == 0) ? 
            'E' : score   
        : score
    },
  },
  created() {
    console.log(this.type, this.rounds, this.cal);
  }
}
</script>
