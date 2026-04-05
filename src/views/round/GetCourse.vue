<template>
        <v-card>
          <v-card-title>Select Course/Tees</v-card-title>

          <v-divider></v-divider>

          <v-card-text class="pb-0" max-height="300px">
            <v-sheet class="title">Course</v-sheet>
            <v-checkbox v-for="(t, name) in courses" :key="name" :label="name" v-model="newRound.course" :value="name" class="ma-0 pa-0"></v-checkbox>
            <div v-if="course">
              <v-sheet class="title">Tees</v-sheet>
              <v-checkbox v-for="(d, tee) in courses[course]" :key="tee" :label="tee" v-model="newRound.tees" :value="tee" class="ma-0 pa-0"></v-checkbox>
            </div>
          </v-card-text>
         
          <v-divider></v-divider>

          <v-card-actions class="d-flex justify-space-between px-6">
            <v-btn text color="error" @click="cancelNewRound">Cancel</v-btn>
            <v-btn text color="primary" @click="setCourse">Continue</v-btn>
          </v-card-actions>

        </v-card>
</template>

<script>
export default {
  name: 'NewRound',
  data() {
    return {
      course: false,
      tees: false,
    }
  },
  computed: {
    user() {
      return this.$store.getters.getUser
    },
    courses() {
      return this.$store.getters.getCourses
    },
    seed() {
      return this.$store.getters.getRoundSeed
    },
  },
  watch: {
    course(value) {
      if (value == 'Elks') {
        this.tees = 'Blue'
      } else if (value == 'Meadowbrook') {
        this.tees = 'White'
      } else {
        this.tees = false
      } 
    }
  },
  methods: {
    setCourse() {
      if (!this.course || ! this.tees) {
        this.$store.dispatch('setSnackbar', 'Course and Tees must be selected')
      } else {
        this.$store.dispatch('updateRoundSeed', {course: this.course, tees: this.tees})
        this.$router.push('/getplayers')
      }
    },
    cancelNewRound() {
      this.$store.dispatch('setRoundSeed', null)
      this.$router.go(-1)
    }
  },
}
</script>