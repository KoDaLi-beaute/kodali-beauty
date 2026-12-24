"use client";
import { useEffect, useState } from "react";
import { ArrowDown, ArrowRight, ArrowUp, ArrowUpRight, Clock3, Menu, X } from "lucide-react";
import { phoneDisplay, services, type Service } from "@/lib/data";
import { supabase } from "@/lib/supabase";

const rub = (n: number) => new Intl.NumberFormat("ru-RU").format(n) + " ₽";
const nav = [["О специалисте", "#about"], ["Услуги", "#services"], ["Прайс", "#price"], ["Сертификаты", "#gifts"], ["Акции", "#offers"], ["Контакты", "#contacts"]];
export default function Home() {
  const hasSupabase = Boolean(supabase);
  const [picked, setPicked] = useState<Service | null>(null); const [menu, setMenu] = useState(false); const [category, setCategory] = useState("Аппаратная косметология"); const [publicServices,setPublicServices]=useState<Service[]>(() => hasSupabase ? [] : services);
  const [identity,setIdentity]=useState({brand:"KoDaLi",specialist:"Наталья Зарянкова",phone:phoneDisplay,address:"ул. Народная, 11В",specialist_photo:"/natalya.jpg",description:""});
  const [headline,setHeadline]=useState("Красота начинается с внимания к себе"); const [heroDescription,setHeroDescription]=useState("Дом косметологии KoDaLi — пространство заботы о коже и о себе.");
  const [publicOffers,setPublicOffers]=useState<any[]>([]); const [certificates,setCertificates]=useState<any[]>([]);
  const [publicCategories,setPublicCategories]=useState<any[]>(() => hasSupabase ? [] : [{id:"device",name:"Аппаратная косметология",image_url:"/clinic-device.png"},{id:"care",name:"Косметологические процедуры",image_url:"/clinic-facial.png"}]);
  const [heroImage,setHeroImage]=useState("/clinic-device.png");
  const [publicContentLoading,setPublicContentLoading]=useState(hasSupabase);
  const [publicContentError,setPublicContentError]=useState(false);
  const tel=identity.phone.replace(/[^+\d]/g,"");
  useEffect(()=>{
    if(!supabase)return;
    let cancelled=false;
    async function loadPublicContent(){
      try{
        const results=await Promise.all([
          supabase!.from("services").select("*").eq("is_visible",true).order("sort_order"),
          supabase!.from("offers").select("*").eq("is_visible",true).order("sort_order"),
          supabase!.from("certificates").select("*").eq("is_visible",true).order("sort_order"),
          supabase!.from("site_settings").select("key,value"),
          supabase!.from("service_categories").select("*").eq("is_visible",true).order("sort_order")
        ]);
        if(cancelled)return;
        const [sv,of,ce,st,ca]=results;
        setPublicContentError(results.some(result=>Boolean(result.error)));
        if(sv.data)setPublicServices(sv.data.map(s=>({id:s.id,category:s.category,name:s.name,area:s.area,duration:s.duration,price:s.price,pricePrefix:s.price_prefix,description:s.description,additionalInfo:s.additional_info,image:s.image_url})));
        if(of.data)setPublicOffers(of.data);
        if(ce.data)setCertificates(ce.data);
        if(ca.data)setPublicCategories(ca.data);
        for(const row of st.data||[]){
          if(row.key==="identity")setIdentity(old=>({...old,...row.value}));
          if(row.key==="homepage"){
            if(row.value.headline)setHeadline(row.value.headline);
            if(row.value.description)setHeroDescription(row.value.description);
            if(row.value.hero_image)setHeroImage(row.value.hero_image);
          }
        }
      }catch{
        if(!cancelled)setPublicContentError(true);
      }finally{
        if(!cancelled)setPublicContentLoading(false);
      }
    }
    void loadPublicContent();
    return()=>{cancelled=true;};
  },[]);
  useEffect(()=>{if(!picked)return;const close=(e:KeyboardEvent)=>e.key==="Escape"&&setPicked(null);window.addEventListener("keydown",close);return()=>window.removeEventListener("keydown",close);},[picked]);
  const list = publicServices.filter(s => s.category === category);
  const certificateAmounts=certificates.map(c=>Number(c.amount)).filter(amount=>Number.isFinite(amount)&&amount>0);
  const minimumCertificateAmount=certificateAmounts.length?Math.min(...certificateAmounts):null;
  return <main>
    <header className="header"><a className="wordmark" href="#home">{identity.brand}<span>ДОМ КОСМЕТОЛОГИИ</span></a><nav className={menu ? "nav nav-open" : "nav"}>{nav.map(([t,h]) => <a key={t} href={h} onClick={() => setMenu(false)}>{t}</a>)}</nav><a className="header-call" href={`tel:${tel}`}>Записаться <ArrowUpRight size={14}/></a><button aria-label="Открыть меню" className="menu-toggle" onClick={() => setMenu(!menu)}>{menu ? <X/> : <Menu/>}</button></header>
    {publicContentError&&!publicContentLoading&&<p className="public-data-note" role="status">Часть информации временно не загрузилась. Попробуйте открыть страницу позже.</p>}
    <section className="hero" id="home"><div className="hero-photo" style={heroImage?{backgroundImage:`url("${heroImage}")`}:undefined}/><div className="hero-overlay"/><div className="hero-content"><p className="eyebrow light">УХОД, В КОТОРОМ ЕСТЬ ВРЕМЯ ДЛЯ ВАС</p><h1>{headline}</h1><p className="hero-desc">{heroDescription}</p><div className="hero-actions"><a className="button button-light" href="#services">Посмотреть процедуры <ArrowRight size={15}/></a><a className="button button-outline" href={`tel:${tel}`}>Записаться по телефону</a></div></div><div className="hero-foot"><span>{identity.specialist.toLocaleUpperCase("ru")}</span><a href="#about">ЛИСТАЙТЕ ВНИЗ <ArrowDown size={14}/></a><span>КОСМЕТОЛОГИЯ · УХОД · ВНИМАНИЕ</span></div></section>
    <section className="intro section-pad"><p className="eyebrow">ПОДХОД KoDaLi</p><h2>Красота — это не спешка.<br/><i>Это бережный выбор себя.</i></h2><p className="intro-copy">Спокойное пространство и процедуры, подобранные с вниманием к вашим потребностям.</p></section>
    <section className="about section-pad" id="about"><div className="about-image"><img src={identity.specialist_photo||"/natalya.jpg"} alt={identity.specialist}/><span className="image-caption">{identity.specialist.toLocaleUpperCase("ru")}</span></div><div className="about-copy"><p className="eyebrow">О СПЕЦИАЛИСТЕ</p><h2>{identity.specialist.split(" ")[0]}<br/><i>{identity.specialist.split(" ").slice(1).join(" ")}</i></h2><p className="about-role">Косметолог дома косметологии {identity.brand}</p>{identity.description&&<><div className="hairline"/><p className="body-copy">{identity.description}</p></>}<a className="text-link" href={`tel:${tel}`}>Связаться по телефону <ArrowUpRight size={15}/></a></div></section>
    <section className="services section-pad" id="services"><div className="section-heading"><div><p className="eyebrow">ЗАБОТА В ДЕТАЛЯХ</p><h2>Выберите своё<br/><i>время для себя</i></h2></div><p className="heading-aside">Процедуры для лица и тела<br/>с индивидуальным подбором</p></div><div className="service-cards">{publicCategories.map((c,i)=><button className="service-card" key={c.id||c.slug||c.name} onClick={()=>{setCategory(c.name);document.getElementById("price")?.scrollIntoView({behavior:"smooth"})}}><img src={c.image_url||(i===0?"/clinic-device.png":"/clinic-facial.png")} alt={c.name} onError={e=>{e.currentTarget.src=i===0?"/clinic-device.png":"/clinic-facial.png"}}/><span className="card-shade"/><span className="card-index">{String(i+1).padStart(2,"0")} / УХОД И ЗАБОТА</span><span className="card-title">{c.name}</span><span className="card-link">Смотреть процедуры <ArrowUpRight size={17}/></span></button>)}{!publicCategories.length&&<p className="public-empty">{publicContentLoading?"Загружаем разделы…":"Категории пока не опубликованы."}</p>}</div></section>
    <section className="price section-pad" id="price"><div className="section-heading"><div><p className="eyebrow">ПРОЗРАЧНО И ПОНЯТНО</p><h2>Прайс-лист</h2></div><p className="heading-aside">Выберите процедуру,<br/>чтобы узнать подробнее</p></div><div className="price-layout"><div className="price-tabs">{publicCategories.map((c:any,i:number)=><button key={c.id||c.slug||c.name} className={category===c.name?"price-tab active":"price-tab"} onClick={()=>setCategory(c.name)}><span>{String(i+1).padStart(2,"0")}</span>{c.name}<ArrowRight size={16}/></button>)}</div><div className="price-list">{list.map((s,i)=><button className="price-row" key={s.id} onClick={()=>setPicked(s)}><span className="row-no">{String(i+1).padStart(2,"0")}</span><span className="row-main"><strong>{s.name}</strong>{s.area&&<small>{s.area}</small>}</span><span className="row-duration">{s.duration&&<><Clock3 size={13}/>{s.duration}</>}</span><span className="row-price">{s.pricePrefix ? `${s.pricePrefix} ` : ""}{rub(s.price)}</span><ArrowUpRight className="row-arrow" size={16}/></button>)}{!list.length&&<p className="public-empty">{publicContentLoading?"Загружаем процедуры…":publicContentError?"Не удалось загрузить прайс. Попробуйте позже.":"В этой категории пока нет опубликованных процедур."}</p>}</div></div></section>
    <section className="gift section-pad" id="gifts"><div className="gift-art"><div className="gift-card"><span>{identity.brand}</span><i>Подарочный<br/>сертификат</i><small>ВРЕМЯ ДЛЯ СЕБЯ</small></div></div><div className="gift-copy"><p className="eyebrow">ПОДАРОК С ЗАБОТОЙ</p><h2>Подарите<br/><i>время для себя</i></h2><p className="body-copy">Подарочный сертификат {identity.brand} — возможность выбрать процедуру или сумму самостоятельно.</p><div className="gift-types">{certificates.map(c=><span key={c.id}>{c.name}{c.amount?` · ${rub(c.amount)}`:""}<ArrowUpRight size={14} strokeWidth={1.5} aria-hidden="true"/></span>)}</div>{minimumCertificateAmount!==null&&<p className="gift-price">Сертификаты от <b>{rub(minimumCertificateAmount)}</b></p>}{!certificates.length&&<p className="public-empty">{publicContentLoading?"Загружаем сертификаты…":publicContentError?"Не удалось загрузить сертификаты. Попробуйте позже.":"Сертификаты пока не опубликованы."}</p>}<a className="text-link" href={`tel:${tel}`}>Узнать подробнее <ArrowUpRight size={15}/></a></div></section>
    <section className="offers section-pad" id="offers"><div className="section-heading"><div><p className="eyebrow">ЗНАК ВНИМАНИЯ</p><h2>Особенные<br/><i>предложения</i></h2></div><p className="heading-aside">Больше поводов<br/>позаботиться о себе</p></div><div className="offer-grid">{publicOffers.map((o,i)=><article className={`offer ${o.offer_type==="referral"?"offer-dark":""} ${o.offer_type==="course"?"offer-course":""}`} key={o.id||o.title}><span className="offer-num">{String(i+1).padStart(2,"0")}</span><span className="offer-label">{o.offer_type==="course"?"КУРС ПРОЦЕДУР":"СПЕЦИАЛЬНОЕ ПРЕДЛОЖЕНИЕ"}</span><h3>{o.title}</h3>{o.image_url&&<img className="offer-image" src={o.image_url} alt={o.title} onError={e=>{e.currentTarget.style.display="none"}}/>}{o.gallery?.length>0&&<div className="offer-gallery">{o.gallery.map((url:string,index:number)=><img src={url} alt={`${o.title}, фото ${index+1}`} key={url} onError={e=>{e.currentTarget.style.display="none"}}/>)}</div>}{o.description&&<p className="course-name">{o.description}</p>}<div className="offer-bottom"><b>{o.inviter_discount_percent!=null?`−${o.inviter_discount_percent}% / −${o.invitee_discount_percent??o.inviter_discount_percent}%`:o.discount_percent!=null?`−${o.discount_percent}%`:o.price!=null?rub(o.price):""}</b><span>{o.conditions||""}{o.valid_until&&<><br/>До {new Date(o.valid_until).toLocaleDateString("ru-RU")}</>}</span></div></article>)}{!publicOffers.length&&<p className="public-empty">{publicContentLoading?"Загружаем предложения…":publicContentError?"Не удалось загрузить предложения. Попробуйте позже.":"Акции пока не опубликованы."}</p>}</div></section>
    <section className="contact section-pad" id="contacts"><div className="contact-title"><p className="eyebrow">БУДЕМ РАДЫ ВСТРЕЧЕ</p><h2>Ваше время<br/><i>начинается здесь</i></h2><a className="button button-dark" href={`tel:${tel}`}>Позвонить для записи <ArrowUpRight size={15}/></a></div><div className="contact-details"><div><span className="eyebrow">ТЕЛЕФОН</span><a className="contact-phone" href={`tel:${tel}`}>{identity.phone}</a></div><div><span className="eyebrow">АДРЕС</span><p>{identity.address}</p></div><div><span className="eyebrow">СПЕЦИАЛИСТ</span><p>{identity.specialist}</p></div><div className="contact-note">Дом косметологии {identity.brand}<br/>Запись осуществляется по телефону</div></div></section>
    <footer className="footer"><a className="wordmark" href="#home">KoDaLi<span>ДОМ КОСМЕТОЛОГИИ</span></a><span>Красота начинается с внимания к себе</span><a href="#home">НАВЕРХ <ArrowUp size={12}/></a><small>© KoDaLi · {new Date().getFullYear()}</small></footer>
    {picked&&<div className="modal-backdrop" role="presentation" onClick={()=>setPicked(null)} onKeyDown={e=>e.key==="Escape"&&setPicked(null)}><section className="procedure-modal" role="dialog" aria-modal="true" aria-label={picked.name} onClick={e=>e.stopPropagation()}><button className="modal-close" aria-label="Закрыть" onClick={()=>setPicked(null)}><X/></button><div className="modal-image"><img src={picked.image||"/clinic-facial.png"} alt=""/></div><div className="modal-copy"><p className="eyebrow">{picked.category}</p><h2>{picked.name}</h2>{picked.area&&<p className="modal-area">{picked.area}</p>}{picked.description&&<p className="body-copy">{picked.description}</p>}{picked.additionalInfo&&<p className="modal-extra">{picked.additionalInfo}</p>}<div className="modal-facts">{picked.duration&&<span><small>ВРЕМЯ</small>{picked.duration}</span>}<span><small>СТОИМОСТЬ</small>{picked.pricePrefix ? `${picked.pricePrefix} ` : ""}{rub(picked.price)}</span></div><a className="button button-dark" href={`tel:${tel}`}>Позвонить для записи <ArrowUpRight size={15}/></a></div></section></div>}
  </main>;
}
