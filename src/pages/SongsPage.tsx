import { useState } from "react";
import { MenuTop } from "@/components/MenuTop";
import { FEELING_SONG_ORDER, FEELING_SONGS, type FeelingSongDraft, feelingLyricsOf, type SongTake } from "@/content/feelingSongDrafts";
import { DRAFT_LANGUAGES, languagesOf, lyricsOf, SONG_DRAFTS, SONG_GUIDE, type SongDraft, type SongVersion } from "@/content/songDrafts";
import { useTitle } from "@/lib/title";
import "@/styles/ideas.css";
import { BackToContents, Contents, goToPlace, useHashPlace } from "./management/Contents";
import { IdeaLink } from "./management/shared";

/** One text to paste into a field of suno.com: its field's name, a button that copies it, and the text as it is. */
function PasteBlock({ field, text }: { field: string; text: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () =>
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  return (
    <div className="ideas-song-block">
      <div className="ideas-song-field">
        <strong>{field}</strong>
        <button type="button" className="ideas-copy" onClick={copy}>
          {copied ? "Kopiert ✓" : "📋 Kopieren"}
        </button>
      </div>
      <pre>{text}</pre>
    </div>
  );
}

/**
 * A song with each of its versions, and in each version its words and Suno fields side by side per language. Every
 * version is made on Suno as a song of its own.
 */
function SongPanel({ song }: { song: SongDraft }) {
  return (
    <section id={song.id} className="ideas-panel">
      <h2>
        {song.emoji} {song.title}
      </h2>
      <p>{song.about}</p>
      <p className="ideas-hint">
        Ideen:{" "}
        {song.ideas.map((id) => (
          <IdeaLink key={id} id={id} />
        ))}{" "}
        · Stimme: {song.voice === "female" ? "Frau (Vocal Gender: Female)" : "Mann (Vocal Gender: Male)"} · Fassungen:{" "}
        {song.versions.map((version) => `${version.minutes} Minuten ${version.label} (${version.bpm} BPM)`).join(", ")}
      </p>
      {song.versions.map((version) => (
        <VersionBlocks key={version.id} version={version} />
      ))}
    </section>
  );
}

/** One version of a song: what to paste into Suno for it, per language. */
function VersionBlocks({ version }: { version: SongVersion }) {
  return (
    <div className="ideas-song-style">
      <h3>
        {version.minutes} Minuten, {version.label}, {version.bpm} BPM
      </h3>
      <div className="ideas-song-languages">
        {languagesOf(version).map((language) => (
          <div key={language.id} lang={language.id}>
            <h4>{language.label}</h4>
            <PasteBlock field="Title" text={version.names[language.id]} />
            <PasteBlock field="Style of Music" text={`${version.style}, ${language.sungIn}`} />
            <PasteBlock field="Exclude Styles" text={version.exclude} />
            <PasteBlock field="Lyrics" text={lyricsOf(version.words[language.id] ?? version.words.en, version.bpm)} />
          </div>
        ))}
      </div>
    </div>
  );
}

/** The take chosen for a language, with its link on suno.com and whether it is downloaded yet. */
function TakeLine({ take }: { take: SongTake | undefined }) {
  if (!take) return <p className="ideas-hint">Noch nicht gemacht</p>;
  return (
    <p className="ideas-hint">
      Gewählt:{" "}
      <a href={`https://suno.com/song/${take.id}`} target="_blank" rel="noreferrer">
        auf suno.com anhören
      </a>
      {take.how ? ` (${take.how})` : ""} · {take.downloaded ? "heruntergeladen ✓" : "wartet auf den nächsten Monat zum Herunterladen"}
    </p>
  );
}

/** A song about feelings (area P): its words and Suno fields per language, in the order they are made. */
function FeelingSongPanel({ song }: { song: FeelingSongDraft }) {
  const languages = FEELING_SONG_ORDER.map((id) => DRAFT_LANGUAGES.find((language) => language.id === id)).filter((language) => language !== undefined);
  return (
    <section id={song.id} className="ideas-panel">
      <h2>
        {song.emoji} {song.title}
      </h2>
      <p>{song.about}</p>
      <p className="ideas-hint">
        Ideen:{" "}
        {song.ideas.map((id) => (
          <IdeaLink key={id} id={id} />
        ))}{" "}
        · Stimme: {song.voice === "female" ? "Frau (Vocal Gender: Female)" : "Mann (Vocal Gender: Male)"} · {song.bpm} BPM
      </p>
      <div className="ideas-song-style">
        <div className="ideas-song-languages">
          {languages.map((language) => (
            <div key={language.id} lang={language.id}>
              <h4>{language.label}</h4>
              <TakeLine take={song.takes?.[language.id]} />
              <PasteBlock field="Title" text={song.names[language.id]} />
              <PasteBlock field="Style of Music" text={`${song.style}, ${language.sungIn}`} />
              <PasteBlock field="Exclude Styles" text={song.exclude} />
              <PasteBlock field="Lyrics" text={feelingLyricsOf(song.words[language.id], song)} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/**
 * Hidden page for grown-ups, reached from /management/: the songs drafted for the timer (`content/songDrafts.ts`) with
 * their words in each language written so far and every Suno field as a block to copy, above them how to make them and
 * fit them to the timer's lengths (5 or 10 minutes) – to read in peace and to pick one before a session makes it (user request, 26
 * November 2026) –, then the songs about feelings (`content/feelingSongDrafts.ts`, area P) in every app language.
 * `#<song id>` in the address shows that song.
 */
export function SongsPage() {
  useTitle("Lieder für Suno");
  useHashPlace(goToPlace);

  return (
    <main className="home ideas" lang="de" dir="ltr">
      <MenuTop to="/management/" back="Management" />
      <h1>
        <span aria-hidden>🎶</span> Lieder für Suno
      </h1>
      <p className="home-subtitle">
        Entwürfe für Timer-Lieder, fertig zum Einfügen auf suno.com: das eine Aufräumlied, 5 Minuten schnell und 10 Minuten ruhiger, mit seinen Worten auf
        Englisch und Deutsch, die schnelle Fassung in allen sieben Sprachen – und die Lieder zu Gefühlen aus dem Buch „Gefühle“, in allen sieben Sprachen. In
        Ruhe lesen, dann in einer neuen Claude-Session mit /musik-erzeugen weitermachen.
      </p>

      <Contents
        groups={[
          { title: "📝 Vorgehen", entries: SONG_GUIDE.map((section) => ({ id: section.id, label: section.title })) },
          {
            title: "🎶 Lieder",
            entries: SONG_DRAFTS.map((song) => ({ id: song.id, label: `${song.emoji} ${song.title}`, note: `${song.names.en} / ${song.names.de}` })),
          },
          {
            title: "💛 Lieder zu Gefühlen",
            entries: FEELING_SONGS.map((song) => ({ id: song.id, label: `${song.emoji} ${song.title}`, note: `${song.names.en} / ${song.names.de}` })),
          },
        ]}
      />

      {SONG_GUIDE.map((section) => (
        <section key={section.id} id={section.id} className="ideas-panel">
          <h2>{section.title}</h2>
          <ul className="ideas-song-points">
            {section.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </section>
      ))}

      {SONG_DRAFTS.map((song) => (
        <SongPanel key={song.id} song={song} />
      ))}

      {FEELING_SONGS.map((song) => (
        <FeelingSongPanel key={song.id} song={song} />
      ))}

      <BackToContents />
    </main>
  );
}
