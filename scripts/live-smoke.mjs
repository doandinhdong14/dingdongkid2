const base = "http://127.0.0.1:3099";

async function run() {
  for (const p of ["/", "/learn", "/login", "/admin/login", "/admin"]) {
    const r = await fetch(base + p);
    if (r.status !== 200) throw new Error(`${p} returned ${r.status}`);
  }

  const c1 = await (
    await fetch(base + "/api/curriculum?level=primary&grade=3&subject=math&book=kntt")
  ).json();
  if (!c1.chapters?.length || !c1.chapters[0].lessons?.length) {
    throw new Error("Primary curriculum empty");
  }
  const lessonId = c1.chapters[0].lessons[0].id;

  const l1 = await (await fetch(base + "/api/lessons/" + lessonId)).json();
  if (!l1.lesson?.theoryBlocks?.length || !l1.lesson?.exercises?.length) {
    throw new Error("Lesson content missing");
  }

  const unauth = await fetch(base + "/api/admin/dashboard");
  if (unauth.status !== 401) {
    throw new Error("Expected 401 on /api/admin/dashboard, got " + unauth.status);
  }

  const loginRes = await fetch(base + "/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "teacher@dingdongkids.vn", password: "Teacher@123" }),
  });
  if (loginRes.status !== 200) throw new Error("Teacher login failed");
  const cookie = loginRes.headers.get("set-cookie").split(";")[0];

  const dashRes = await fetch(base + "/api/admin/dashboard", {
    headers: { Cookie: cookie },
  });
  const dash = await dashRes.json();
  if (!dash.statusCounts || dash.statusCounts.published < 1) {
    throw new Error("Dashboard stats invalid");
  }

  const tplRes = await fetch(base + "/api/admin/exercises/template", {
    headers: { Cookie: cookie },
  });
  if (tplRes.status !== 200) throw new Error("Excel template failed");

  const submitRes = await fetch(base + `/api/lessons/${lessonId}/submit`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ answers: {}, durationSeconds: 25 }),
  });
  const submitData = await submitRes.json();
  if (typeof submitData.score !== "number" || submitData.totalQuestions < 1) {
    throw new Error("Submit grading failed");
  }

  console.log("LIVE_E2E_OK", {
    primaryChapters: c1.chapters.length,
    publishedLessons: dash.statusCounts.published,
    totalExercises: dash.totalExercises,
    submittedTotal: submitData.totalQuestions,
  });
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
