'use client';
export default function ErrorPage({reset}:{error:Error;reset:()=>void}){
 return <main><section className="card"><h1>Не вдалося відкрити сторінку</h1>
 <p className="subtitle">Спробуйте завантажити її ще раз.</p>
 <button type="button" className="btn primary section-block" onClick={reset}>Спробувати ще раз</button></section></main>;
}
