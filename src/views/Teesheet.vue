<template>
  <v-container id="test" class="bg3">
      <div class="pa-2 headline">Tee Sheet</div>
      <v-card v-for="(t, i) in rawGroups" :key="i" class="mb-2">
        <v-card-title class="py-2">
          {{t.time}}
        </v-card-title>
        <v-card-text class="pb-2">
          {{t.names}}
        </v-card-text>
      </v-card>
  </v-container>
</template>

<script>
import moment from 'moment'

export default {
  name: 'Teesheet',
  data: () => {
    return {
      teeBox: ['1', '2A', '2B', '3', '4', '5A', '5B', '6'],
      weekNum: Math.floor((((moment().dayOfYear()- 131) - 0.1) / 7) % 18),
      rawGroups: [
        {time: "2:50", names: "Jones, Theel, Hauser, Buxton"},
        {time: "3:00", names: "Nankivel, Giesey, Giesey, Gregor"},
        {time: "3:10", names: "Lees, Lees, Madden, Nankivel"},
        {time: "3:20", names: "Johnson, Gabrielson, Thies, Garstenshlager"},
        {time: "3:30", names: "Clarke, Crowson, Kooiman, Crowson, McDaniel"},
        {time: "3:40", names: "Cameron, Stover, Leonardo, Heilman"}
        // {time: "4:00", names: "Johnson, Gabrielson, Thies, Garstenshlager"},
      ]
    }
  },
  computed: {
    date() {
      return (moment().day() <= 3) ? (moment().day(3).format('YYYY-MM-DD')) : (moment().day(10).format('YYYY-MM-DD'))
    },
    groups() {
      return this.rawGroups.slice(this.weekNum).concat(this.rawGroups.slice(0,this.weekNum))
    },
    type() {
      return this.$route.params.type
    },
    year() {
      return this.$route.params.year
    }
  },
  // async created() {
  //   let g = await getDoc(doc(fs, 'leagues', this.type))
  //   this.rawGroups = g.data()[this.year].groups
  // }
}
</script>