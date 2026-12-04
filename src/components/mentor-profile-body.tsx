import { formatDate } from "@/lib/utils";
import { SOURCE_TYPE_LABELS } from "@/lib/constants";
import type { MentorProfile } from "@/lib/mentors";

function Section({
  index,
  title,
  children,
}: {
  index: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border-t border-line pt-7">
      <div className="flex items-baseline gap-3">
        <span className="font-mono text-[10px] text-ink-faint">{index}</span>
        <h2 className="font-serif text-[22px] leading-tight text-ink">{title}</h2>
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export default function MentorProfileBody({ mentor }: { mentor: MentorProfile }) {
  return (
    <div className="space-y-8">
      <Section index="01" title="About">
        <div className="space-y-4">
          {mentor.bio.split(/\n{2,}/).map((paragraph, index) => (
            <p key={index} className="text-[15px] leading-7 text-ink-soft">
              {paragraph}
            </p>
          ))}
        </div>
      </Section>

      {mentor.experiences.length > 0 ? (
        <Section index="02" title="Professional experience">
          <ol className="relative space-y-6 border-l border-line pl-5">
            {mentor.experiences.map((experience) => (
              <li key={experience.id} className="relative">
                <span className="absolute -left-[25px] top-2 h-2 w-2 rounded-full border border-line bg-paper" />
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-[15px] font-medium text-ink">{experience.position}</h3>
                  <span className="font-mono text-[11px] text-ink-faint">
                    {experience.startYear || "—"}–{experience.current ? "Present" : experience.endYear || "—"}
                  </span>
                </div>
                <p className="mt-0.5 text-[13px] text-ink-soft">{experience.company}</p>
                {experience.description ? (
                  <p className="mt-2 text-[13px] leading-6 text-ink-soft">{experience.description}</p>
                ) : null}
              </li>
            ))}
          </ol>
        </Section>
      ) : null}

      {mentor.educations.length > 0 ? (
        <Section index="03" title="Education">
          <ul className="space-y-4">
            {mentor.educations.map((education) => (
              <li key={education.id} className="border-b border-line pb-4 last:border-0 last:pb-0">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-[15px] text-ink">
                    {education.qualification}
                    {education.field ? <span className="text-ink-soft">, {education.field}</span> : null}
                  </h3>
                  <span className="font-mono text-[11px] text-ink-faint">
                    {education.startYear || "—"}–{education.endYear || "—"}
                  </span>
                </div>
                <p className="mt-0.5 text-[13px] text-ink-soft">{education.institution}</p>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      {mentor.achievements.length > 0 ? (
        <Section index="04" title="Achievements">
          <ul className="space-y-4">
            {mentor.achievements.map((achievement) => (
              <li key={achievement.id} className="border-b border-line pb-4 last:border-0 last:pb-0">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-[15px] text-ink">{achievement.title}</h3>
                  {achievement.year ? (
                    <span className="font-mono text-[11px] text-ink-faint">{achievement.year}</span>
                  ) : null}
                </div>
                {achievement.description ? (
                  <p className="mt-1.5 text-[13px] leading-6 text-ink-soft">{achievement.description}</p>
                ) : null}
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      {mentor.helpTopics.length > 0 ? (
        <Section index="05" title="What I can help with">
          <ul className="grid gap-2 sm:grid-cols-2">
            {mentor.helpTopics.map((topic) => (
              <li
                key={topic}
                className="flex items-start gap-2.5 rounded-lg border border-line bg-surface px-3.5 py-3 text-[13px] leading-5 text-ink-soft"
              >
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent" />
                {topic}
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      {mentor.sources.length > 0 ? (
        <Section index="06" title="Sources & verification">
          <ul className="space-y-3">
            {mentor.sources.map((source) => (
              <li key={source.id} className="border-b border-line pb-3 last:border-0 last:pb-0">
                <a
                  href={source.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="break-all text-[13px] text-ink-soft underline decoration-line underline-offset-2 hover:text-ink"
                >
                  {source.sourceUrl}
                </a>
                <p className="mt-1 text-[11px] uppercase tracking-[0.06em] text-ink-faint">
                  {SOURCE_TYPE_LABELS[source.sourceType] || "Source"} · checked {formatDate(source.checkedAt)}
                </p>
                {source.informationSupported ? (
                  <p className="mt-1 text-[12px] leading-5 text-ink-soft">{source.informationSupported}</p>
                ) : null}
              </li>
            ))}
          </ul>
          <p className="mt-4 rounded-lg border border-line bg-surface px-3.5 py-3 text-[11px] leading-5 text-ink-faint">
            Verification means this person&apos;s identity and professional details were checked
            against the public sources above. It does not mean the person has endorsed this
            directory or agreed to provide mentorship. Contact details are shown only where they
            were publicly published. If something is wrong, use the correction or removal request
            on this page.
          </p>
        </Section>
      ) : null}

      <p className="border-t border-line pt-4 text-[11px] uppercase tracking-[0.08em] text-ink-faint">
        Profile last updated {formatDate(mentor.updatedAt)}
      </p>
    </div>
  );
}
