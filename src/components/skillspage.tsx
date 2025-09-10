// src/app/my-works/page.tsx

export default function SkillsPage() {
  const skills = [
    { name: "JavaScript / TypeScript", level: "Advanced" },
    { name: "React / Next.js", level: "Advanced" },
    { name: "Node.js", level: "Intermediate" },
    { name: "Python", level: "Intermediate" },
    { name: "UI/UX & Design Systems", level: "Intermediate" },
    { name: "Canvas & WebGL", level: "Intermediate" },
  ];

  return (
    <section
      id="my-works"
      className="min-h-screen flex flex-col items-center justify-center bg-gray-100 px-6 py-20"
    >
      <div className="max-w-5xl w-full text-center">
        <h2 className="text-4xl font-bold mb-6">Skills</h2>

        <ul className="grid gap-6 sm:grid-cols-2 md:grid-cols-3">
          {skills.map((skill, i) => (
            <li
              key={i}
              className="bg-white rounded-xl shadow p-6 hover:shadow-lg transition"
            >
              <p className="font-semibold text-lg">{skill.name}</p>
              <p className="text-sm text-gray-500 mt-2">{skill.level}</p>
            </li>
          ))}
        </ul>

        <div className="mt-10 text-sm text-gray-600">
          <p>
            Interested in collaborating? Click <span className="font-medium">Get in touch</span> in the
            navbar to open the contact form.
          </p>
        </div>
      </div>
    </section>
  );
}
