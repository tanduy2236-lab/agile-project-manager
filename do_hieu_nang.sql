-- Đo hiệu năng truy vấn task của Scrum Board, trước và sau khi có index.
-- Chỉ dùng bảng tạm: không sửa bảng tasks, tự xóa khi kết thúc.
-- psql:    psql "<DATABASE_URL, bỏ phần ?schema=...>" -f do_hieu_nang.sql
-- pgAdmin: mở file trong Query Tool rồi chạy toàn bộ (F5).

DROP TABLE IF EXISTS pg_temp.bench_tasks;
DROP TABLE IF EXISTS pg_temp.bench_result;

CREATE TEMP TABLE bench_tasks (LIKE tasks INCLUDING DEFAULTS);
CREATE TEMP TABLE bench_result (stage text, run int, ms numeric, plan text);

-- 100.000 task chia đều cho 100 project (mỗi project 1.000 task)
INSERT INTO bench_tasks (id, project_id, sprint_id, column_id, title, position, updated_at)
SELECT g, g % 100 + 1, (g / 100) % 5 + 1, (g / 500) % 4 + 1, 'Bench ' || g, g, now()
FROM generate_series(1, 100000) g;

ANALYZE bench_tasks;

CREATE OR REPLACE FUNCTION pg_temp.measure(label text) RETURNS void AS $$
DECLARE
    q text := 'SELECT * FROM bench_tasks WHERE project_id = 2 AND sprint_id = 1
               ORDER BY column_id, position';
    j json;
BEGIN
    EXECUTE q;  -- chạy nháp để làm nóng cache
    FOR i IN 1..7 LOOP
        EXECUTE 'EXPLAIN (ANALYZE, FORMAT JSON) ' || q INTO j;
        INSERT INTO bench_result VALUES (
            label, i,
            (j -> 0 ->> 'Execution Time')::numeric,
            concat_ws(' > ',
                j -> 0 -> 'Plan' ->> 'Node Type',
                j -> 0 -> 'Plan' -> 'Plans' -> 0 ->> 'Node Type')
        );
    END LOOP;
END $$ LANGUAGE plpgsql;

SELECT pg_temp.measure('1. Khong index');

-- Cùng định nghĩa với index trong migration của dự án
CREATE INDEX ON bench_tasks (project_id, sprint_id, column_id, position);
ANALYZE bench_tasks;

SELECT pg_temp.measure('2. Co index');

-- KẾT QUẢ: trung vị của 7 lần chạy
SELECT stage AS trang_thai,
       round(percentile_cont(0.5) WITHIN GROUP (ORDER BY ms)::numeric, 3) AS trung_vi_ms,
       min(ms) AS nhanh_nhat_ms,
       max(ms) AS cham_nhat_ms,
       max(plan) AS ke_hoach
FROM bench_result
GROUP BY stage
ORDER BY stage;
