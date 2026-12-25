import styles from "./DeskNotes.module.css";

const scheduleSource = "https://github.com/Felix-Zuo/factory-production-notice-agent/blob/main/sample_data/scheduling_plan.json";
const shifts = [
  {order:"A01", revision:"R3", qty:96, start:"08:00", end:"14:00", part:["Drive control cabinet","驱动控制柜"]},
  {order:"B01", revision:"R2", qty:72, start:"14:30", end:"19:30", part:["Sensor hub assembly","传感器集线器总成"]},
] as const;

// The schedule stays beside the issued notice. Handover is the reason to
// carry the revision onto each order, so both shifts remain in view.
export function ShiftRegister({ en }: {en:boolean}) {
  return <a className={styles.stub} href={scheduleSource} target="_blank" rel="noreferrer"
    aria-label={en?"View the sample schedule for both shifts":"查看两班的样例排程"} data-handover="">
    <span>{en?"Schedule":"排程"}<span aria-hidden>↗</span></span>
    {shifts.map(shift=>
      <span className={styles.shift} key={shift.order}>
        <span className={styles.ids}><b>{shift.order}</b><b>{shift.revision}</b></span>
        <span>{shift.start}–{shift.end}</span>
        <span className={styles.part}>{shift.part[en?0:1]}</span>
        <span>{shift.qty} {en?"sets":"套"}</span>
      </span>
    )}
  </a>;
}
