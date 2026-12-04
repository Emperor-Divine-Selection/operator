-- 运营端演示数据：补齐「待审 / 已拒绝 / 已通过但未激活」三种状态。
-- 只用于本地开发库 identity_db；固定 UUID，可重复执行。
--
--   docker exec -i runeshop-postgres-1 \
--     psql -U runeshop -d identity_db < dev/seed-demo.sql

BEGIN;

-- ---------------------------------------------------------------------------
-- 1. 待审申请（pending）：默认列表页要看到的主要数据
-- ---------------------------------------------------------------------------
INSERT INTO merchant_applications
    (id, created_at, updated_at, shop_name, username, email,
     status, reviewed_by, reviewed_at, review_note)
VALUES
    ('01a24010-0001-7000-8000-000000000001',
     now() - interval '25 minutes', now() - interval '25 minutes',
     '星尘茶馆', 'startea', 'startea@example.com',
     'pending', NULL, NULL, NULL),

    ('01a24010-0002-7000-8000-000000000002',
     now() - interval '2 hours', now() - interval '2 hours',
     '月影杂货铺', 'moonmart', 'moonmart@example.com',
     'pending', NULL, NULL, NULL),

    ('01a24010-0003-7000-8000-000000000003',
     now() - interval '5 hours', now() - interval '5 hours',
     '北境书咖', 'nordicbook', 'nordic@example.com',
     'pending', NULL, NULL, NULL),

    ('01a24010-0004-7000-8000-000000000004',
     now() - interval '1 day', now() - interval '1 day',
     '糖霜甜品屋', 'sugarfrost', 'sugar@example.com',
     'pending', NULL, NULL, NULL),

    ('01a24010-0005-7000-8000-000000000005',
     now() - interval '2 days', now() - interval '2 days',
     '铁匠工坊', 'ironforge', 'iron@example.com',
     'pending', NULL, NULL, NULL),

    ('01a24010-0006-7000-8000-000000000006',
     now() - interval '3 days', now() - interval '3 days',
     '雾隐花店', 'mistflower', 'mist@example.com',
     'pending', NULL, NULL, NULL),

    ('01a24010-0007-7000-8000-000000000007',
     now() - interval '4 days', now() - interval '4 days',
     '长夜放映厅', 'nightcinema', 'cinema@example.com',
     'pending', NULL, NULL, NULL),

    ('01a24010-0008-7000-8000-000000000008',
     now() - interval '5 days', now() - interval '5 days',
     '纸鸢手作', 'kitecraft', 'kite@example.com',
     'pending', NULL, NULL, NULL),

    -- 故意和已通过的「夜航书屋」同名：点通过应返回 1004
    ('01a24010-0009-7000-8000-000000000009',
     now() - interval '6 days', now() - interval '6 days',
     '夜航书屋', 'nightowl2', 'nightowl2@example.com',
     'pending', NULL, NULL, NULL),

    -- 超长店名：列表截断 / 详情换行
    ('01a24010-000a-7000-8000-00000000000a',
     now() - interval '7 days', now() - interval '7 days',
     '月光下的旧书、咖啡与猫的安静角落', 'mooncorner', 'mooncorner@example.com',
     'pending', NULL, NULL, NULL)
ON CONFLICT (id) DO NOTHING;

-- ---------------------------------------------------------------------------
-- 2. 最近被拒绝的申请（rejected）：看拒绝原因展示
-- ---------------------------------------------------------------------------
INSERT INTO merchant_applications
    (id, created_at, updated_at, shop_name, username, email,
     status, reviewed_by, reviewed_at, review_note)
VALUES
    ('01a24020-0001-7000-8000-000000000001',
     now() - interval '8 hours', now() - interval '7 hours',
     '潮汐唱片行', 'tidercords', 'tidercords@example.com',
     'rejected',
     (SELECT id FROM operators WHERE username = 'root'),
     now() - interval '7 hours',
     '经营地址与营业执照登记地址不一致，请补充门店实拍照片和租赁合同后再提交。'),

    ('01a24020-0002-7000-8000-000000000002',
     now() - interval '1 day 6 hours', now() - interval '1 day 5 hours',
     '松果玩具屋', 'pinecone', 'pinecone@example.com',
     'rejected',
     (SELECT id FROM operators WHERE username = 'root'),
     now() - interval '1 day 5 hours',
     '经营范围包含食品，但未提交食品经营许可证。')
ON CONFLICT (id) DO NOTHING;

-- ---------------------------------------------------------------------------
-- 3. 已通过、但还没激活的商户：给「待激活」页补两条
-- ---------------------------------------------------------------------------
INSERT INTO shops (id, created_at, updated_at, name, status)
VALUES
    ('01a24040-0001-7000-8000-000000000001',
     now() - interval '2 days', now() - interval '2 days',
     '琥珀咖啡馆', 'active'),
    ('01a24040-0002-7000-8000-000000000002',
     now() - interval '3 days', now() - interval '3 days',
     '深蓝唱片', 'active')
ON CONFLICT (id) DO NOTHING;

INSERT INTO merchant_applications
    (id, created_at, updated_at, shop_name, username, email,
     status, reviewed_by, reviewed_at, review_note)
VALUES
    ('01a24030-0001-7000-8000-000000000001',
     now() - interval '2 days', now() - interval '2 days',
     '琥珀咖啡馆', 'ambercafe', 'ambercafe@example.com',
     'approved',
     (SELECT id FROM operators WHERE username = 'root'),
     now() - interval '2 days', NULL),

    ('01a24030-0002-7000-8000-000000000002',
     now() - interval '3 days', now() - interval '3 days',
     '深蓝唱片', 'deepblue', 'deepblue@example.com',
     'approved',
     (SELECT id FROM operators WHERE username = 'root'),
     now() - interval '3 days', NULL)
ON CONFLICT (id) DO NOTHING;

INSERT INTO merchants
    (id, created_at, updated_at, shop_id, role_id,
     username, password_hash, email, status)
VALUES
    ('01a24050-0001-7000-8000-000000000001',
     now() - interval '2 days', now() - interval '2 days',
     '01a24040-0001-7000-8000-000000000001',
     (SELECT id FROM merchant_roles WHERE permission = 'owner'),
     'ambercafe', NULL, 'ambercafe@example.com', 'active'),

    ('01a24050-0002-7000-8000-000000000002',
     now() - interval '3 days', now() - interval '3 days',
     '01a24040-0002-7000-8000-000000000002',
     (SELECT id FROM merchant_roles WHERE permission = 'owner'),
     'deepblue', NULL, 'deepblue@example.com', 'active')
ON CONFLICT (id) DO NOTHING;

COMMIT;

-- 执行完自检
SELECT status, count(*) AS count
  FROM merchant_applications
 GROUP BY status
 ORDER BY status;

SELECT count(*) AS unactivated_merchants
  FROM merchants
 WHERE password_hash IS NULL;
