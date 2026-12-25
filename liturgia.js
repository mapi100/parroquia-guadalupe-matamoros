/* Año litúrgico: calendario romano general con las adaptaciones de México.
   Todo se calcula a partir de la fecha; no hay que actualizarlo cada año. */
(function () {
    "use strict";
    const DAY = 864e5;
    // Los días se manejan como medianoche UTC para evitar cambios de horario.
    const day = (y, m, d) => Date.UTC(y, m - 1, d);
    const plus = (t, n) => t + n * DAY;
    const weekday = t => new Date(t).getUTCDay();
    const sundayFrom = t => plus(t, (7 - weekday(t)) % 7);

    // Pascua gregoriana (algoritmo de Meeus, Jones y Butcher).
    function easter(y) {
        const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = b >> 2, e = b % 4;
        const g = Math.floor((8 * b + 13) / 25), h = (19 * a + b - d - g + 15) % 30;
        const i = c >> 2, k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7;
        const m = Math.floor((a + 11 * h + 19 * l) / 433), n = Math.floor((h + l - 7 * m + 90) / 25);
        return day(y, n, (h + l - 7 * m + 33 * n + 19) % 32);
    }
    const advent = y => plus(sundayFrom(day(y, 12, 18)), -21);
    // México celebra la Epifanía el domingo entre el 2 y el 8 de enero.
    const epiphany = y => sundayFrom(day(y, 1, 2));
    const baptism = y => plus(epiphany(y), new Date(epiphany(y)).getUTCDate() > 6 ? 1 : 7);

    function season(t) {
        const y = new Date(t).getUTCFullYear(), e = easter(y);
        if (t >= day(y, 12, 25) || t <= baptism(y)) return ["Tiempo de Navidad", "blanco"];
        if (t >= advent(y)) return ["Tiempo de Adviento", "morado"];
        if (t === plus(e, -7)) return ["Semana Santa", "rojo"];
        if (t === plus(e, -2)) return ["Triduo Pascual", "rojo"];
        if (t === plus(e, -3)) return ["Triduo Pascual", "blanco"];
        if (t === plus(e, -1)) return ["Triduo Pascual", "morado"];
        if (t > plus(e, -7) && t < e) return ["Semana Santa", "morado"];
        if (t >= plus(e, -46) && t < e) return ["Tiempo de Cuaresma", "morado"];
        if (t === plus(e, 49)) return ["Tiempo de Pascua", "rojo"];
        if (t >= e && t < plus(e, 49)) return ["Tiempo de Pascua", "blanco"];
        return ["Tiempo Ordinario", "verde"];
    }

    function feasts(y) {
        const e = easter(y), a = advent(y), sacredHeart = plus(e, 68);
        // Una solemnidad impedida pasa al día que marcan las normas.
        let joseph = day(y, 3, 19), annunciation = day(y, 3, 25);
        if (joseph >= plus(e, -7) && joseph <= e) joseph = plus(e, -8);
        else if (weekday(joseph) === 0) joseph = plus(joseph, 1);
        if (annunciation >= plus(e, -7) && annunciation <= plus(e, 7)) annunciation = plus(e, 8);
        else if (weekday(annunciation) === 0) annunciation = plus(annunciation, 1);
        const john = day(y, 6, 24), peter = day(y, 6, 29);
        const immaculate = day(y, 12, 8), christmas = day(y, 12, 25);
        return [
            [day(y, 1, 1), "Santa María, Madre de Dios"],
            [epiphany(y), "Epifanía del Señor"],
            [baptism(y), "Bautismo del Señor"],
            [day(y, 2, 2), "Presentación del Señor"],
            [plus(e, -46), "Miércoles de Ceniza"],
            [joseph, "San José"],
            [annunciation, "Anunciación del Señor"],
            [plus(e, -7), "Domingo de Ramos"],
            [plus(e, -3), "Jueves Santo"],
            [plus(e, -2), "Viernes Santo"],
            [plus(e, -1), "Vigilia Pascual"],
            [e, "Domingo de Resurrección"],
            [plus(e, 7), "Divina Misericordia"],
            [plus(e, 42), "Ascensión del Señor"],
            [plus(e, 49), "Pentecostés"],
            [plus(e, 56), "Santísima Trinidad"],
            [sacredHeart, "Sagrado Corazón de Jesús"],
            [john === sacredHeart ? plus(john, -1) : john, "San Juan Bautista"],
            [peter === sacredHeart ? plus(peter, 1) : peter, "San Pedro y San Pablo"],
            [day(y, 8, 6), "Transfiguración del Señor"],
            [day(y, 8, 15), "Asunción de María"],
            [day(y, 9, 14), "Exaltación de la Santa Cruz"],
            [day(y, 11, 1), "Todos los Santos"],
            [day(y, 11, 2), "Fieles Difuntos"],
            [plus(a, -7), "Cristo Rey"],
            [a, "Primer Domingo de Adviento"],
            [weekday(immaculate) === 0 ? plus(immaculate, 1) : immaculate, "Inmaculada Concepción"],
            [day(y, 12, 12), "Virgen de Guadalupe"],
            [christmas, "Navidad"],
            // Domingo después de Navidad; si Navidad es domingo, el 30.
            [weekday(christmas) === 0 ? day(y, 12, 30) : sundayFrom(plus(christmas, 1)), "Sagrada Familia"]
        ].sort((p, q) => p[0] - q[0]);
    }

    function next(t) {
        const y = new Date(t).getUTCFullYear();
        return feasts(y).concat(feasts(y + 1)).find(f => f[0] >= t);
    }
    // El día de hoy en Matamoros, sin importar dónde esté quien visita.
    function today(now) {
        const parts = {};
        for (const p of new Intl.DateTimeFormat("en-US", { timeZone: "America/Matamoros", year: "numeric", month: "numeric", day: "numeric" }).formatToParts(now)) parts[p.type] = Number(p.value);
        return day(parts.year, parts.month, parts.day);
    }
    const week = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
    const months = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
    function dateText(t, name) {
        const d = new Date(t), text = d.getUTCDate() + " de " + months[d.getUTCMonth()];
        // «Miércoles de Ceniza · 10 de febrero» ya dice el día de la semana.
        return name.toLowerCase().includes(week[d.getUTCDay()]) ? text : week[d.getUTCDay()] + " " + text;
    }

    if (typeof document === "undefined") { module.exports = { day, easter, advent, season, feasts, next, today, dateText }; return; }
    try {
        const box = document.getElementById("liturgia"), t = today(new Date());
        const [name, color] = season(t), [when, feast] = next(t);
        box.dataset.color = color;
        document.getElementById("liturgia-tiempo").textContent = name;
        document.getElementById("liturgia-cuando").textContent = when === t ? "Hoy celebramos" : "Próxima celebración";
        document.getElementById("liturgia-fiesta").textContent = feast;
        const date = document.getElementById("liturgia-fecha");
        date.textContent = dateText(when, feast);
        date.dateTime = new Date(when).toISOString().slice(0, 10);
        box.hidden = false;
    } catch { /* Si algo falla, la franja queda oculta y la página sigue igual. */ }
}());
