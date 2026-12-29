import Image from 'next/image';
import Link from 'next/link';
import styles from './login.module.css';

export default function LoginPreview() {
 return <main className={styles.page}>
  <section className={styles.panel}>
   <div className={styles.brand}>
    <Image src="/clinic-logo.jpeg" width={480} height={370} alt="Оксани Стасів — стоматологія" priority />
   </div>
   <p className={styles.eyebrow}>DENTAL CLINIC</p>
   <h1>Вхід до кабінету</h1>
   <p className={styles.description}>Робочий простір стоматологічної клініки</p>
   <div className={styles.fields}>
    <label>Логін<input type="text" placeholder="Введіть логін" autoComplete="off" /></label>
    <label>Пароль<input type="password" placeholder="Введіть пароль" autoComplete="off" /></label>
    <button type="button" disabled>Увійти</button>
   </div>
   <p className={styles.note}>Демонстраційний екран. Вхід не підключено.</p>
   <Link className={styles.back} href="/">Повернутися до робочого простору</Link>
  </section>
 </main>;
}
