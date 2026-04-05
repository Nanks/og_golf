import moment from 'moment'
import _ from 'lodash'

export const today = moment().format().split('T')[0]

export const roundStats = (round) => {
  return {
    totals: () => {
      return [
        _.sum(round.scores.slice(0, 9)),
        _.sum(round.scores.slice(9,18)),
        _.sum(round.scores)
      ]
    }
  }
}