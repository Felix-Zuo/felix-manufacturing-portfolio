"use client";

import {useId, useState} from "react";
import s from "./BuildWeek.module.css";

const week = [
  ["Mon","周一","Drawing","核图","R&D confirms which seal goes on this batch. I check the revision with the supplier.","研发确认这批用哪版油封，我再跟供应商核对图号和版本。"],
  ["Tue","周二","Setup","调机","I check that the tooling and spares are here before the machine technician arrives.","设备厂家的工程师到场前，我先确认工装和备件都到齐了。"],
  ["Wed","周三","Trial","试产","I go through the first-off results with quality and check what needs adjusting before assembly.","跟质量工程师看首件结果，确认装配前还有哪些地方要调。"],
  ["Thu","周四","Assembly","装配","120 hubs and eight spare seals. Any delivery after the 16th misses this build.","120 套轮毂，另备 8 只油封。16 日后才到的料，这批就用不上了。"],
  ["Fri","周五","Dispatch","发货","I need final inspection to clear the batch before I can confirm dispatch to the customer.","发货前还要查终检结果。质量放行，我才能给客户准信。"],
] as const;

// Keep these four rectangles in the SVG coordinate system. PlanningMatch
// measures them when the clock hands land and the assembly date opens up.
export function BuildWeek({english:en}:{english:boolean}) {
  const [day,pick] = useState(3);
  const answer = useId();
  return <div className={s.week} data-schedule={day+13}>
    <svg className={s.plot} data-gantt="" viewBox="0 0 500 128" preserveAspectRatio="none" aria-hidden="true">
      <rect width="500" height="128" fill="transparent"/>
      <g className={s.cursor} style={{transform:"translateX("+(day*100)+"px)"}}>
        <rect x="0" y="0" width="100" height="128" fill="#ffbd7a" opacity=".075"/>
        <path d="M50 0V128" stroke="#f9bd72" strokeWidth="1" strokeDasharray="3 4" opacity=".82"/>
      </g>
      <path d="M0 0V128 M100 0V128 M200 0V128 M300 0V128 M400 0V128 M500 0V128"
        stroke="currentColor" opacity=".23"/>
      <path className={s.link} d="M50 16 H83 C105 16 95 48 116 48 H184 C205 48 195 80 216 80 H284 C305 80 295 112 316 112 H450"
        fill="none" pathLength="1"/>
      {week.slice(0,4).map((row,i)=><rect key={row[0]} x={100*i+10} y={9+32*i} width="80" height="14" rx="1.2"
        data-chosen={day===i} className={s.block}/>)}
      <g data-dispatch="" transform="translate(450 112)">
        <path d="M0 -9 9 0 0 9 -9 0Z" fill={day===4?"#fff5cc":"#fe946c"}/>
        <circle className={s.pulse} r="14" stroke="#ff9773" fill="none"/>
      </g>
    </svg>
    <div className={s.calendar} role="group" aria-label={en?"April build schedule":"四月排期"}>
      {week.map(([d,z,task,name],i)=><button key={d} type="button" aria-pressed={i===day} aria-controls={answer}
        onClick={()=>pick(i)}>
        <time dateTime={"2026-04-"+(13+i)}>{en?d:z} <b>{13+i}</b></time>
        <span>{en?task:name}</span>
      </button>)}
    </div>
    <div className={s.task} id={answer} role="status" aria-atomic="true">
      <time dateTime={"2026-04-"+(13+day)}>{en?(13+day)+" Apr":"4 月 "+(13+day)+" 日"}</time>
      <span key={day}>{week[day][en?4:5]}</span>
    </div>
  </div>;
}
