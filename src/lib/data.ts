export type Service = { id: string; category: string; name: string; area?: string; duration?: string; price: number; pricePrefix?: string; description?: string; additionalInfo?: string; image?: string };
export const services: Service[] = [
  ...[
    ["Микротоки", "Лицо", "40 минут", 1300], ["Микротоки", "Лицо + шея", "60 минут", 1500], ["Микротоки", "Лицо + шея + декольте", "1 час 10 минут", 1800],
    ["RF-лифтинг", "Лицо", "40 минут", 1300], ["RF-лифтинг", "Лицо + шея", "60 минут", 1500], ["RF-лифтинг", "Лицо + шея + декольте", "1 час 10 минут", 1800],
    ["Микронидлинг", "Лицо", "40 минут", 2000], ["Микронидлинг", "Лицо + шея", "60 минут", 2300], ["Микронидлинг", "Лицо + шея + декольте", "1 час 20 минут", 2600],
    ["Дополнительные процедуры", "Зоны по телу", "Время индивидуальное", 2500, "от"]
  ].map(([name, area, duration, price, prefix]) => ({ id: `${name}-${area}`, category: "Аппаратная косметология", name: String(name), area: String(area), duration: String(duration), price: Number(price), ...(prefix ? { pricePrefix: String(prefix) } : {}) } as Service)),
  ...[
    ["Комбинированная чистка", "", "От 1,5 часа", 2200], ["Лечение угревой сыпи", "", "От 1,5 часа", 2500], ["Классический массаж лица", "", "30 минут", 1200], ["Маска по типу кожи", "", "15 минут", 300], ["Альгинатная маска", "", "15 минут", 300], ["Карбокситерапия + маска", "", "40 минут", 1500], ["Поверхностный пилинг (индивидуальный подбор) + маска", "", "", 2000], ["Неинвазивная пептидная DERMA-РЕКОНСТРУКЦИЯ RESVERATROL A7", "", "2 часа", 3500]
  ].map(([name, area, duration, price]) => ({ id: String(name), category: "Косметологические процедуры", name: String(name), area: String(area), duration: String(duration), price: Number(price) } as Service))
];
export const phoneDisplay = "8 908 024 88 71";
export const phoneLink = "+79080248871";
