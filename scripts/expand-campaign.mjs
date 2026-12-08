import { readFileSync, writeFileSync } from 'node:fs'
const previous = JSON.parse(readFileSync('docs/pre-v030/levels.json','utf8'))
const verified = JSON.parse(readFileSync('docs/pre-v030/verified-solutions.json','utf8'))
const density = [1,5,4,4,5,4,4,4,4,5,4,4,4,4,4,3,3,4,4,5]
const campaign = previous.map((level,index) => {
  const cohort = density[index]
  const oldCohort = level.id === 20 ? 3 : 1
  const witness = verified[index].witness
  const queue = witness.flatMap((id, i) => {
    if (level.locks || i < 2 || i % 3 === 2) return i < 2 || level.locks ? [id] : witness.slice(i,i+3).sort((a,b)=>a-b)
    return []
  })
  return {
    ...level,
    lanes: level.lanes.map(lane => lane.filter((_,depth)=> depth % oldCohort === 0).flatMap(color => Array(cohort).fill(color))),
    magnets: level.magnets.map(([color, count]) => [color,count/oldCohort*cohort]),
    witness: level.witness.map(([color, count]) => [color,count/oldCohort*cohort]),
    queue, cohort,
  }
})
writeFileSync('src/levels.json',JSON.stringify(campaign,null,2)+'\n')

