// seed-demo.mjs
// Nạp dữ liệu MẪU để demo. Đặt trong thư mục `server/` (cùng cấp package.json của server).
// Chỉ THÊM dữ liệu mới (tài khoản @demo.example.com và 1 Project demo), không sửa dữ liệu cũ.
//
//   cd server
//   node --env-file=../.env seed-demo.mjs            xem trước, KHÔNG ghi gì
//   node --env-file=../.env seed-demo.mjs --apply    ghi dữ liệu demo
//   node --env-file=../.env seed-demo.mjs --reset    xóa dữ liệu demo đã nạp
//
// Nên chạy trên cơ sở dữ liệu riêng cho demo (DATABASE_URL trỏ tới DB demo, đã chạy migrate).

import { pathToFileURL } from 'node:url';

const PASSWORD = 'Demo@123';
const PROJECT_NAME = 'Ứng dụng đặt lịch khám bệnh';

const USERS = [
  { key: 'owner',  name: 'Nguyễn Minh Anh', email: 'owner@demo.example.com',  role: 'OWNER'  },
  { key: 'admin',  name: 'Trần Thu Hà',     email: 'admin@demo.example.com',  role: 'ADMIN'  },
  { key: 'bao',    name: 'Lê Quốc Bảo',     email: 'bao@demo.example.com',    role: 'MEMBER' },
  { key: 'lan',    name: 'Phạm Ngọc Lan',   email: 'lan@demo.example.com',    role: 'MEMBER' },
];

// Mặc định nếu chưa học được quy ước từ dữ liệu có sẵn (xem learnConventions)
const DEFAULT_COLUMNS = [
  { name: 'To Do',       statusKey: 'TODO',        position: 0, status: 'Todo' },
  { name: 'In Progress', statusKey: 'IN_PROGRESS', position: 1, status: 'In Progress' },
  { name: 'Testing',     statusKey: 'TESTING',     position: 2, status: 'Testing' },
  { name: 'Done',        statusKey: 'DONE',        position: 3, status: 'Done' },
];

// Mốc thời gian tương đối so với HÔM NAY (12:00 giờ Việt Nam = 05:00 UTC)
function makeDay() {
  const base = new Date();
  base.setUTCHours(5, 0, 0, 0);
  return (n, minutes = 0) => new Date(base.getTime() + n * 86400000 + minutes * 60000);
}

// ---------- học quy ước từ dữ liệu có sẵn ----------
export async function learnConventions(prisma) {
  const conv = {
    columns: DEFAULT_COLUMNS, learnedColumns: false,
    backlogType: 'TASK', sprintTaskType: 'TASK',
  };
  const names = new Set(DEFAULT_COLUMNS.map((c) => c.name));
  const anyCol = await prisma.taskColumn.findFirst({ orderBy: { id: 'asc' }, select: { projectId: true } });
  if (anyCol) {
    const cols = await prisma.taskColumn.findMany({ where: { projectId: anyCol.projectId }, orderBy: { position: 'asc' } });
    const picked = [];
    for (const name of names) {
      const c = cols.find((x) => x.name === name);
      if (!c) continue;
      const t = await prisma.task.findFirst({ where: { columnId: c.id }, select: { status: true } });
      const def = DEFAULT_COLUMNS.find((d) => d.name === name);
      picked.push({ name, statusKey: c.statusKey, position: def.position, status: t?.status ?? def.status });
    }
    if (picked.length === DEFAULT_COLUMNS.length) { conv.columns = picked; conv.learnedColumns = true; }
  }
  const bl = await prisma.task.findFirst({ where: { sprintId: null }, orderBy: { id: 'asc' }, select: { type: true } });
  if (bl?.type) conv.backlogType = bl.type;
  const st = await prisma.task.findFirst({ where: { sprintId: { not: null } }, orderBy: { id: 'asc' }, select: { type: true } });
  if (st?.type) conv.sprintTaskType = st.type;
  return conv;
}

// ---------- kế hoạch dữ liệu ----------
export function buildPlan(day, conv) {
  const colOf = (n) => conv.columns.find((c) => c.name === n);
  const sprints = [
    { key: 's1', name: 'Sprint 1 – Nền tảng hệ thống', goal: 'Hoàn thành đăng ký, đăng nhập và quản lý hồ sơ bệnh nhân', status: 'Completed', start: day(-20), end: day(-7) },
    { key: 's2', name: 'Sprint 2 – Đặt lịch khám',     goal: 'Cho phép bệnh nhân tìm bác sĩ và đặt lịch khám',          status: 'Active',    start: day(-6),  end: day(8) },
    { key: 's3', name: 'Sprint 3 – Thanh toán và nhắc lịch', goal: 'Thanh toán trực tuyến và nhắc lịch khám',          status: 'Planning',  start: day(9),   end: day(22) },
  ];
  // done: số ngày (so với hôm nay) hoàn thành; due: hạn (số ngày so với hôm nay)
  const tasks = [
    // Backlog (chưa thuộc Sprint)
    { key: 'b1', sprint: null, col: null, title: 'Đặt lịch khám theo chuyên khoa', pri: 'High', sp: 5, who: null, type: 'backlog', order: 1,
      desc: 'Là bệnh nhân, tôi muốn đặt lịch khám theo chuyên khoa để gặp đúng bác sĩ.' },
    { key: 'b2', sprint: null, col: null, title: 'Xem lịch sử các lần khám', pri: 'Medium', sp: 3, who: null, type: 'backlog', order: 2,
      desc: 'Là bệnh nhân, tôi muốn xem lịch sử khám để theo dõi sức khỏe.' },
    { key: 'b3', sprint: null, col: null, title: 'Nhắc lịch khám qua email', pri: 'Medium', sp: 5, who: null, type: 'backlog', order: 3,
      desc: 'Là bệnh nhân, tôi muốn nhận email nhắc lịch để không bỏ lỡ buổi khám.' },
    { key: 'b4', sprint: null, col: null, title: 'Thanh toán phí khám trực tuyến', pri: 'High', sp: 8, who: null, type: 'backlog', order: 4,
      desc: 'Là bệnh nhân, tôi muốn thanh toán trực tuyến để không phải trả tại quầy.' },
    { key: 'b5', sprint: null, col: null, title: 'Đánh giá bác sĩ sau khi khám', pri: 'Low', sp: 3, who: null, type: 'backlog', order: 5,
      desc: 'Là bệnh nhân, tôi muốn đánh giá bác sĩ để góp ý chất lượng dịch vụ.' },
    { key: 'b6', sprint: null, col: null, title: 'Báo cáo thống kê lượt khám theo tháng', pri: 'Low', sp: 5, who: null, type: 'backlog', order: 6,
      desc: 'Là quản trị viên, tôi muốn xem thống kê lượt khám để theo dõi hoạt động.' },
    // Sprint 1 (đã hoàn thành)
    { key: 'p1', sprint: 's1', col: 'Done', title: 'Thiết kế cơ sở dữ liệu', pri: 'High', sp: 3, who: 'admin', done: -18, due: -17 },
    { key: 'p2', sprint: 's1', col: 'Done', title: 'Đăng ký và đăng nhập', pri: 'High', sp: 5, who: 'bao', done: -14, due: -13 },
    { key: 'p3', sprint: 's1', col: 'Done', title: 'Quản lý hồ sơ bệnh nhân', pri: 'High', sp: 5, who: 'lan', done: -10, due: -9 },
    { key: 'p4', sprint: 's1', col: 'Done', title: 'Xem danh sách bác sĩ', pri: 'Medium', sp: 3, who: 'bao', done: -8, due: -8 },
    // Sprint 2 (đang chạy)
    { key: 't7', sprint: 's2', col: 'Done',        title: 'Thiết kế giao diện trang đặt lịch', pri: 'High',   sp: 3, who: 'lan',   done: -5, due: -3 },
    { key: 't1', sprint: 's2', col: 'Done',        title: 'Tìm kiếm bác sĩ theo chuyên khoa',  pri: 'Medium', sp: 3, who: 'bao',   done: -4, due: -2 },
    { key: 't2', sprint: 's2', col: 'Done',        title: 'Xem chi tiết bác sĩ và lịch trống',  pri: 'Medium', sp: 2, who: 'lan',   done: -2, due: -1 },
    { key: 't3', sprint: 's2', col: 'In Progress', title: 'Chọn khung giờ và xác nhận đặt lịch', pri: 'High',  sp: 5, who: 'bao',   due: -1 },   // quá hạn
    { key: 't8', sprint: 's2', col: 'In Progress', title: 'Kiểm thử luồng đặt lịch',            pri: 'High',   sp: 5, who: 'admin', due: 3 },
    { key: 't4', sprint: 's2', col: 'Testing',     title: 'Gửi thông báo xác nhận đặt lịch',    pri: 'Medium', sp: 3, who: 'lan',   due: 1 },    // sắp đến hạn
    { key: 't5', sprint: 's2', col: 'To Do',       title: 'Hủy hoặc đổi lịch khám',             pri: 'Medium', sp: 3, who: 'admin', due: 5 },
    { key: 't6', sprint: 's2', col: 'To Do',       title: 'Viết tài liệu hướng dẫn sử dụng',    pri: 'Low',    sp: 2, who: 'admin', due: 8 },
  ];
  const sprintStart = Object.fromEntries(sprints.map((s) => [s.key, s.start]));
  tasks.forEach((t) => {
    const c = t.col ? colOf(t.col) : null;
    t.status = c?.status ?? null;
    t.createdAt = t.sprint ? sprintStart[t.sprint] : day(-30);
    t.dueDate = t.due !== undefined ? day(t.due) : null;
    t.doneAt = t.done !== undefined ? day(t.done) : null;
  });
  const dependencies = [{ task: 't5', dependsOn: 't3', by: 'admin' }];
  const comments = [
    { task: 't3', by: 'bao',   text: 'Đã xong phần chọn khung giờ, đang làm bước xác nhận đặt lịch.', at: day(-2, 120) },
    { task: 't3', by: 'admin', text: 'Nhớ kiểm tra trường hợp hai người đặt trùng một khung giờ nhé.', at: day(-1, 60) },
    { task: 't4', by: 'lan',   text: 'Đã gửi thử email xác nhận, nhờ Hà kiểm tra giúp phần nội dung.', at: day(0, -180) },
    { task: 't1', by: 'bao',   text: 'Đã hoàn thành phần tìm kiếm, kết quả lọc theo chuyên khoa chạy đúng.', at: day(-4, 90) },
  ];
  const folders = ['Tài liệu yêu cầu', 'Biên bản họp'];
  const notifications = [
    { to: 'bao',   task: 't3', vi: 'Bạn được giao Task "Chọn khung giờ và xác nhận đặt lịch"', en: 'You were assigned the task "Chọn khung giờ và xác nhận đặt lịch"', at: day(-6, 30), read: true },
    { to: 'bao',   task: 't3', vi: 'Task "Chọn khung giờ và xác nhận đặt lịch" đã quá hạn', en: 'Task "Chọn khung giờ và xác nhận đặt lịch" is overdue', at: day(0, -240), read: false },
    { to: 'lan',   task: 't4', vi: 'Bạn được giao Task "Gửi thông báo xác nhận đặt lịch"', en: 'You were assigned the task "Gửi thông báo xác nhận đặt lịch"', at: day(-3, 45), read: false },
    { to: 'lan',   task: 't4', vi: 'Task "Gửi thông báo xác nhận đặt lịch" sắp đến hạn', en: 'Task "Gửi thông báo xác nhận đặt lịch" is due soon', at: day(0, -200), read: false },
    { to: 'admin', task: 't5', vi: 'Bạn được giao Task "Hủy hoặc đổi lịch khám"', en: 'You were assigned the task "Hủy hoặc đổi lịch khám"', at: day(-6, 50), read: true },
    { to: 'admin', task: 't3', vi: 'Task "Chọn khung giờ và xác nhận đặt lịch" đã quá hạn', en: 'Task "Chọn khung giờ và xác nhận đặt lịch" is overdue', at: day(0, -230), read: false },
    { to: 'owner', task: 't2', vi: 'Task "Xem chi tiết bác sĩ và lịch trống" đã được chuyển sang Done', en: 'Task "Xem chi tiết bác sĩ và lịch trống" was moved to Done', at: day(-2, 20), read: false },
    { to: 'owner', task: 't1', vi: 'Task "Tìm kiếm bác sĩ theo chuyên khoa" đã được chuyển sang Done', en: 'Task "Tìm kiếm bác sĩ theo chuyên khoa" was moved to Done', at: day(-4, 25), read: true },
  ];
  return { sprints, tasks, dependencies, comments, folders, notifications };
}

// ---------- ghi dữ liệu ----------
export async function run({ prisma, hash, apply = false, reset = false, log = console.log }) {
  if (reset) {
    const owner = await prisma.user.findUnique({ where: { email: USERS[0].email } });
    if (owner) {
      const del = await prisma.project.deleteMany({ where: { name: PROJECT_NAME, ownerId: owner.id } });
      log(`Đã xóa ${del.count} Project demo (kèm Task, Sprint, bình luận… theo quan hệ xóa dây chuyền).`);
    }
    const du = await prisma.user.deleteMany({ where: { email: { in: USERS.map((u) => u.email) } } });
    log(`Đã xóa ${du.count} tài khoản demo.`);
    return;
  }

  const conv = await learnConventions(prisma);
  const day = makeDay();
  const plan = buildPlan(day, conv);
  const nBacklog = plan.tasks.filter((t) => !t.sprint).length;
  const totalSp = plan.tasks.filter((t) => t.sprint === 's2').reduce((a, t) => a + t.sp, 0);
  const doneSp = plan.tasks.filter((t) => t.sprint === 's2' && t.doneAt).reduce((a, t) => a + t.sp, 0);

  log('--- Quy ước đã học từ dữ liệu có sẵn ---');
  log('Cột Scrum Board:', conv.learnedColumns ? 'lấy từ dự án có sẵn' : 'DÙNG MẶC ĐỊNH (chưa có dự án mẫu để học) – nên kiểm tra statusKey/status');
  conv.columns.forEach((c) => log(`  ${c.name} → statusKey=${c.statusKey}, status=${c.status}`));
  log(`type của mục Backlog: ${conv.backlogType}; type của Task trong Sprint: ${conv.sprintTaskType}`);
  log('--- Kế hoạch ---');
  log(`${USERS.length} tài khoản, 1 Project, ${plan.sprints.length} Sprint, ${plan.tasks.length} mục công việc (${nBacklog} trong Backlog)`);
  log(`Sprint 2 (Active): tổng ${totalSp} SP, hoàn thành ${doneSp} SP, còn lại ${totalSp - doneSp} SP`);
  log(`${plan.dependencies.length} phụ thuộc, ${plan.comments.length} bình luận, ${plan.folders.length} thư mục tài liệu, ${plan.notifications.length} thông báo`);
  if (!apply) { log('\n(Chỉ xem trước. Thêm --apply để ghi vào cơ sở dữ liệu.)'); return; }

  const existing = await prisma.user.findUnique({ where: { email: USERS[0].email } });
  if (existing) {
    const p = await prisma.project.findFirst({ where: { ownerId: existing.id, name: PROJECT_NAME } });
    if (p) { log('Dữ liệu demo đã tồn tại. Chạy với --reset để xóa rồi nạp lại.'); return; }
  }

  const passwordHash = await hash(PASSWORD);
  await prisma.$transaction(async (tx) => {
    const U = {};
    for (const u of USERS) {
      const found = await tx.user.findUnique({ where: { email: u.email } });
      U[u.key] = found ?? await tx.user.create({
        data: { name: u.name, email: u.email, passwordHash, createdAt: day(-40), setting: { create: {} } },
      });
    }
    const project = await tx.project.create({
      data: {
        name: PROJECT_NAME, status: 'ACTIVE', ownerId: U.owner.id, createdAt: day(-35), updatedAt: day(-1),
        description: 'Xây dựng ứng dụng giúp bệnh nhân tìm bác sĩ và đặt lịch khám trực tuyến.',
      },
    });
    for (const u of USERS) await tx.projectMember.create({ data: { projectId: project.id, userId: U[u.key].id, role: u.role } });

    const COL = {};
    for (const c of conv.columns) {
      COL[c.name] = await tx.taskColumn.create({ data: { projectId: project.id, name: c.name, statusKey: c.statusKey, position: c.position } });
    }
    const SP = {};
    for (const s of plan.sprints) {
      SP[s.key] = await tx.sprint.create({
        data: { projectId: project.id, name: s.name, goal: s.goal, status: s.status, startDate: s.start, endDate: s.end, updatedAt: day(0) },
      });
    }
    const T = {};
    const posInCol = {};
    for (const t of plan.tasks) {
      const colName = t.col;
      posInCol[colName ?? '_'] = (posInCol[colName ?? '_'] ?? 0) + 1;
      T[t.key] = await tx.task.create({
        data: {
          projectId: project.id, title: t.title, description: t.desc ?? null, priority: t.pri, storyPoint: t.sp,
          status: t.status ?? 'Todo', dueDate: t.dueDate,
          columnId: colName ? COL[colName].id : null,
          sprintId: t.sprint ? SP[t.sprint].id : null,
          assigneeId: t.who ? U[t.who].id : null,
          position: posInCol[colName ?? '_'],
          type: t.sprint ? conv.sprintTaskType : conv.backlogType,
          backlogOrder: t.order ?? 0,
          createdAt: t.createdAt, updatedAt: t.doneAt ?? day(0, -60),
        },
      });
      if (t.doneAt) {
        await tx.taskHistory.create({
          data: { taskId: T[t.key].id, changedById: U[t.who].id, field: 'status', oldValue: 'In Progress', newValue: 'Done', createdAt: t.doneAt },
        });
      }
    }
    for (const d of plan.dependencies) {
      await tx.taskDependency.create({ data: { taskId: T[d.task].id, dependsOnTaskId: T[d.dependsOn].id, createdById: U[d.by].id } });
    }
    for (const c of plan.comments) {
      await tx.comment.create({ data: { taskId: T[c.task].id, userId: U[c.by].id, content: c.text, createdAt: c.at, updatedAt: c.at } });
    }
    for (const name of plan.folders) {
      await tx.documentFolder.create({ data: { projectId: project.id, name, createdBy: U.owner.id } });
    }
    for (const n of plan.notifications) {
      await tx.notification.create({
        data: { userId: U[n.to].id, content: n.en, contentVi: n.vi, contentEn: n.en, relatedTaskId: T[n.task].id, isRead: n.read, createdAt: n.at },
      });
    }
    // Nhật ký hoạt động (Recent Activity trên Dashboard) – giá trị `action` là suy đoán
    const doneTasks = plan.tasks.filter((t) => t.sprint === 's2' && t.doneAt).sort((a, b) => a.doneAt - b.doneAt);
    for (const t of doneTasks) {
      await tx.projectActivity.create({
        data: {
          projectId: project.id, userId: U[t.who].id, taskId: T[t.key].id, action: 'TASK_MOVED',
          description: `Task "${t.title}" moved from In Progress to Done`, createdAt: t.doneAt,
        },
      });
    }
  }, { timeout: 60000 });

  log('\nXong. Tài khoản demo (mật khẩu chung: ' + PASSWORD + '):');
  USERS.forEach((u) => log(`  ${u.role.padEnd(6)} ${u.email}  (${u.name})`));
  log('Tài liệu: hãy tải 2 tệp PDF lên bằng giao diện (cần tệp thật) để demo phiên bản tài liệu.');
}

// ---------- chạy từ dòng lệnh ----------
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const { PrismaClient } = await import('@prisma/client');
  const bcrypt = (await import('bcrypt')).default;
  const prisma = new PrismaClient();
  try {
    await run({
      prisma,
      hash: (p) => bcrypt.hash(p, 10),
      apply: process.argv.includes('--apply'),
      reset: process.argv.includes('--reset'),
    });
  } catch (e) {
    console.error(e);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}
