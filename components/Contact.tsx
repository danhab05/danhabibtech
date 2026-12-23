"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import Arrow from "@/components/Arrow";
import Star from "@/components/Star";
import { SITE, needTypes } from "@/lib/data";
import "@/components/sections/contact.css";

type Status = "idle" | "sending" | "sent" | "error";

/** Rang d'un bloc dans la cascade d'entrée (80 ms par rang). */
const rank = (i: number) => ({ "--i": i }) as CSSProperties;

/**
 * Contact : le dernier temps fort avant le pied de page. Le titre, en très grand, tient dans une orbite
 * inclinée. Au défilement, l'étoile fait le tour du titre et laisse le trait derrière elle ; elle revient
 * se poser à son point de départ, juste après « projet », quand l'orbite est fermée.
 */
export default function Contact() {
  const [status, setStatus] = useState<Status>("idle");
  const [sentTo, setSentTo] = useState({ firstName: "", email: "" });
  const doneRef = useRef<HTMLHeadingElement>(null);

  // Le formulaire disparaît : on amène le focus (et les lecteurs d'écran) sur la confirmation.
  useEffect(() => {
    if (status === "sent") doneRef.current?.focus();
  }, [status]);

  /** Le formulaire est envoyé par /api/contact (Brevo) directement dans nos boîtes. */
  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const payload = Object.fromEntries(new FormData(form));

    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(String(res.status));
      setSentTo({
        firstName: String(payload.firstName ?? "").trim(),
        email: String(payload.email ?? "").trim(),
      });
      form.reset();
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  };

  return (
    <section className="contact" id="contact" aria-labelledby="contact-title">
      <div className="wrap contact-grid">
        <div className="contact-top">
          <p className="label" data-reveal="fade">
            Contact
          </p>
          <div className="contact-head">
            {/* L'orbite : le trait part de l'étoile, monte par la droite, passe au-dessus du titre (la partie
                qui entre à l'écran la première) et revient par-dessous se fermer sur elle. */}
            <div className="contact-orbit" aria-hidden="true" data-scrub="top 90%, top 40%">
              <svg className="contact-orbit-line" viewBox="0 0 640 280" fill="none" focusable="false">
                <path
                  pathLength={1}
                  data-draw
                  d="M597.13 210A320 140 0 1 0 42.87 70A320 140 0 1 0 597.13 210"
                />
              </svg>
              <Star className="contact-star" />
            </div>
            <h2 id="contact-title" className="contact-title display" data-reveal="lines">
              Parlons de votre <span className="em">projet</span>
            </h2>
          </div>
        </div>

        <div className="contact-info">
          <p className="lead contact-lead" data-reveal="rise">
            Dites-nous en quelques lignes ce qui vous fait perdre du temps. Nous
            vous répondons sous <span className="contact-nb">24 h</span>, et on voit ensemble comment vous aider.
          </p>
          <div className="contact-direct" data-reveal="rise" style={rank(1)}>
            <a className="contact-channel" href={`mailto:${SITE.email}`}>
              <span className="contact-channel-label">Email</span>
              <span className="contact-channel-value">{SITE.email}</span>
            </a>
            <a
              className="contact-channel"
              href={SITE.links.linkedin}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="contact-channel-label">LinkedIn</span>
              <span className="contact-channel-value">
                Dan Habib <Arrow to="out" />
              </span>
            </a>
          </div>
          <p className="contact-hours" data-reveal="rise" style={rank(2)}>
            <span className="contact-nb">Lun – ven et dimanche,</span>{" "}
            <span className="contact-nb">8 h – 20 h</span> ·{" "}
            <span className="contact-nb">Paris et à distance</span>
          </p>
        </div>

        {/* Monté après coup : pas de révélation à l'entrée ici, le moteur ne le verrait pas. */}
        {status === "sent" && (
          <div className="contact-done" role="status">
            <span className="done-check" aria-hidden="true">
              <Star />
            </span>
            <h3 ref={doneRef} tabIndex={-1}>
              Message envoyé{sentTo.firstName ? `, merci ${sentTo.firstName}` : ""} !
            </h3>
            <p>
              Nous avons bien reçu votre demande. Vous aurez un retour
              généralement sous <span className="contact-nb">24 h.</span>
            </p>
            {sentTo.email && (
              <p className="done-mail">
                Un email de confirmation vient de partir à{" "}
                <strong>{sentTo.email}</strong>. Pensez à regarder dans vos
                spams.
              </p>
            )}
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setStatus("idle")}
            >
              Envoyer une autre demande
            </button>
          </div>
        )}

        <form
          className="contact-form"
          onSubmit={onSubmit}
          hidden={status === "sent"}
        >
          <div className="field-row" data-reveal="rise">
            <div className="field">
              <label htmlFor="firstName">Prénom</label>
              <input id="firstName" name="firstName" type="text" required />
            </div>
            <div className="field">
              <label htmlFor="company">Entreprise</label>
              <input id="company" name="company" type="text" />
            </div>
          </div>

          <div className="field-row" data-reveal="rise" style={rank(1)}>
            <div className="field">
              <label htmlFor="email">Email</label>
              <input id="email" name="email" type="email" required />
            </div>
            <div className="field">
              <label htmlFor="phone">
                Téléphone <span className="field-opt">(facultatif)</span>
              </label>
              <input id="phone" name="phone" type="tel" />
            </div>
          </div>

          <div className="field field-select" data-reveal="rise" style={rank(2)}>
            <label htmlFor="needType">Type de besoin</label>
            <select id="needType" name="needType" defaultValue="">
              <option value="" disabled>
                Choisir
              </option>
              {needTypes.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>

          <div className="field field-area" data-reveal="rise" style={rank(3)}>
            <label htmlFor="message">Votre besoin</label>
            <textarea
              id="message"
              name="message"
              rows={5}
              required
              placeholder="Ex. : on recopie chaque commande du site dans un tableur, ça prend une heure par jour."
            />
          </div>

          {/* Piège à robots : invisible et hors du parcours clavier. */}
          <div className="field-honey" aria-hidden="true">
            <label htmlFor="website">Site web</label>
            <input
              id="website"
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
            />
          </div>

          {/* La révélation est portée par l'enveloppe : le bouton garde son déplacement magnétique. */}
          <div className="form-foot" data-reveal="rise" style={rank(4)}>
            <button
              className="btn btn-gold form-submit"
              type="submit"
              disabled={status === "sending"}
              data-magnetic
            >
              {status === "sending" ? "Envoi…" : "Envoyer ma demande"}
            </button>

            <p
              className="form-note"
              role="status"
              data-state={status === "error" ? "error" : undefined}
            >
              {status === "error" ? (
                `L’envoi n’a pas fonctionné. Réessayez, ou écrivez-nous directement à ${SITE.email}.`
              ) : (
                <>
                  Votre message nous est envoyé directement, nous répondons sous{" "}
                  <span className="contact-nb">24 h.</span>
                </>
              )}
            </p>
          </div>
        </form>
      </div>
    </section>
  );
}
