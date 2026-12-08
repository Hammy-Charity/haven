import subprocess, sys
U = {k: f"00000000-0000-0000-0000-00000000000{c}" for k, c in dict(owner="a", staff="b", staff2="c", vol="d", vol2="e", member="f", member2="1").items()}
A1, A2 = "aaaaaaaa-0000-0000-0000-000000000001", "aaaaaaaa-0000-0000-0000-000000000002"
ORG = "11111111-1111-1111-1111-111111111111"
def run(who, sql):
    if who == "db": pre = ""  # the database owner, as the scheduled job runs
    elif who == "anon": pre = "set role anon; select set_config('request.jwt.claims','{\"role\":\"anon\"}',false);"
    elif who == "service": pre = "set role service_role; select set_config('request.jwt.claims','{\"role\":\"service_role\"}',false);"
    else: pre = f"set role authenticated; select set_config('request.jwt.claims','{{\"sub\":\"{U[who]}\",\"role\":\"authenticated\"}}',false);"
    # run inside a transaction and roll back so every test starts from the seed
    p = subprocess.run(["psql", "-h", "/tmp/pg", "-p", "5499", "-U", "postgres", "-d", "t", "-tAq", "-v", "ON_ERROR_STOP=1"],
        input=f"begin; {pre} {sql}; rollback;", capture_output=True, text=True)
    out = [l for l in p.stdout.strip().splitlines() if l and not l.startswith('{')][-1:] 
    return ("ERROR" if p.returncode else (out[0] if out else "")), p.stderr.strip().splitlines()[-1:] 
fails = 0
def check(name, who, sql, expect):
    global fails
    got, err = run(who, sql)
    ok = (got == expect) if expect != "ERROR" else got == "ERROR"
    fails += not ok
    print(("PASS " if ok else "FAIL ") + name + ("" if ok else f"   got={got!r} expect={expect!r} {err}"))
cnt = lambda t, w="true": f"select count(*) from {t} where {w}"
upd = lambda t, setc, w: f"with u as (update {t} set {setc} where {w} returning 1) select count(*) from u"

# volunteers
check("volunteer sees only assigned application", "vol", cnt("applications"), "1")
check("unassigned volunteer sees no applications", "vol2", cnt("applications"), "0")
check("volunteer can't see organizations", "vol", cnt("organizations"), "0")
check("volunteer can't see donations", "vol", cnt("donations"), "0")
check("volunteer can't see other team members' rows", "vol", cnt("admins"), "1")
check("volunteer adds note to assigned app", "vol", f"insert into application_notes (application_id, author_id, author_name, body) values ('{A1}','{U['vol']}','Vol','ok'); select 1", "1")
check("volunteer can't note an unassigned app", "vol", f"insert into application_notes (application_id, author_id, author_name, body) values ('{A2}','{U['vol']}','Vol','x')", "ERROR")
check("volunteer recommends on assigned app", "vol", upd("applications", "status='awaiting_approval', recommendation_decision='approve'", f"id='{A1}'"), "1")
check("volunteer can't approve", "vol", upd("applications", "status='approved'", f"id='{A1}'"), "ERROR")
check("volunteer's draft is ignored", "vol", upd("applications", "draft='{\"x\":1}'", f"id='{A1}'") + f"; select coalesce(draft::text,'none') from applications where id='{A1}'", "none")
check("volunteer can't assign volunteers", "vol", f"insert into application_assignments (application_id,user_id,kind) values ('{A2}','{U['vol2']}','volunteer')", "ERROR")
check("volunteer writes audit entry", "vol", f"insert into admin_audit (actor_id, actor_name, action) values ('{U['vol']}','Vol','noted'); select 1", "1")
check("volunteer can't read audit", "vol", cnt("admin_audit"), "0")

# staff
check("staff see all applications", "staff", cnt("applications"), "2")
check("staff see organizations", "staff", cnt("organizations"), "1")
check("staff see donations", "staff", cnt("donations"), "1")
check("staff approve a delegated application", "staff", upd("applications", "status='approved'", f"id='{A1}'"), "1")
check("staff can't approve one not delegated", "staff", upd("applications", "status='approved'", f"id='{A2}'"), "ERROR")
check("other staff can't approve the delegated one", "staff2", upd("applications", "status='declined'", f"id='{A1}'"), "ERROR")
check("staff assign a volunteer", "staff", f"insert into application_assignments (application_id,user_id,kind) values ('{A2}','{U['vol2']}','volunteer'); select 1", "1")
check("staff can't delegate approval", "staff", f"insert into application_assignments (application_id,user_id,kind) values ('{A2}','{U['staff2']}','approver')", "ERROR")
check("staff can't be assigned as a volunteer", "owner", f"insert into application_assignments (application_id,user_id,kind) values ('{A2}','{U['staff']}','volunteer')", "ERROR")
check("volunteer can't be made an approver", "owner", f"insert into application_assignments (application_id,user_id,kind) values ('{A2}','{U['vol']}','approver')", "ERROR")
check("staff can't change team roles", "staff", upd("admins", "role='owner'", f"user_id='{U['staff']}'"), "0")
check("staff edit an organization", "staff", upd("organizations", "summary='new'", f"id='{ORG}'"), "1")

# owner
check("owner approves anything", "owner", upd("applications", "status='approved'", f"id='{A2}'"), "1")
check("owner delegates approval", "owner", f"insert into application_assignments (application_id,user_id,kind) values ('{A2}','{U['staff2']}','approver'); select 1", "1")
check("owner changes a role", "owner", upd("admins", "role='staff'", f"user_id='{U['vol2']}'"), "1")

# organizations (members)
check("member sees own organization", "member", cnt("organizations"), "1")
check("member sees own donations", "member", cnt("donations"), "1")
check("member can't see applications", "member", cnt("applications"), "0")
check("member can't publish own site", "member", upd("organizations", "status='live'", f"id='{ORG}'") + f"; select status from organizations where id='{ORG}'", "onboarding")
check("member's domain change resets to pending", "member", upd("organizations", "custom_domain='a.org', custom_domain_status='active'", f"id='{ORG}'") + f"; select custom_domain_status from organizations where id='{ORG}'", "pending")
check("member uploads photo to own folder", "member", f"insert into storage.objects (bucket_id,name) values ('update-photos','{ORG}/1.jpg'); select 1", "1")
check("member can't upload to another folder", "member", f"insert into storage.objects (bucket_id,name) values ('update-photos','22222222-2222-2222-2222-222222222222/1.jpg')", "ERROR")

# people, freeze and payout hold
M2 = U["member2"]
check("seeded member is the main contact", "member", f"select role from org_members where user_id='{U['member']}'", "main")
check("member sees their organization's people", "service", f"insert into org_members (org_id,user_id) values ('{ORG}','{M2}'); set role authenticated; select set_config('request.jwt.claims','{{\"sub\":\"{U['member']}\",\"role\":\"authenticated\"}}',false); " + cnt("org_members"), "2")
check("member can't add people directly", "member", f"insert into org_members (org_id,user_id) values ('{ORG}','{M2}')", "ERROR")
check("sixth person is refused", "service", "insert into auth.users (id,email) select gen_random_uuid(), 'p'||g||'@x' from generate_series(1,5) g; " + f"insert into org_members (org_id,user_id) select '{ORG}', id from auth.users where email like 'p%@x'", "ERROR")
check("removing the main contact promotes the next person", "service", f"insert into org_members (org_id,user_id) values ('{ORG}','{M2}'); delete from org_members where user_id='{U['member']}'; select role from org_members where user_id='{M2}'", "main")
check("member can't change payout directly", "member", upd("organizations", "payout_details='hacker'", f"id='{ORG}'") + f"; select coalesce(payout_details,'none') from organizations where id='{ORG}'", "none")
check("member requests a payout change (held)", "member", upd("organizations", "payout_pending='new acct', payout_pending_at='2000-01-01'", f"id='{ORG}'") + f"; select (payout_pending_at > now() - interval '1 minute')::text from organizations where id='{ORG}'", "true")
check("held change applies after 48 hours", "db", f"update organizations set payout_pending='new acct', payout_pending_at=now()-interval '49 hours' where id='{ORG}'; select private.apply_due_payouts(); select payout_details from organizations where id='{ORG}'", "new acct")
check("held change waits before 48 hours", "db", f"update organizations set payout_pending='new acct', payout_pending_at=now()-interval '47 hours' where id='{ORG}'; select private.apply_due_payouts(); select coalesce(payout_details,'none') from organizations where id='{ORG}'", "none")
check("member can't unfreeze", "service", f"update organizations set frozen_at=now() where id='{ORG}'; set role authenticated; select set_config('request.jwt.claims','{{\"sub\":\"{U['member']}\",\"role\":\"authenticated\"}}',false); " + upd("organizations", "frozen_at=null", f"id='{ORG}'"), "ERROR")
check("frozen org can't edit its site", "service", f"update organizations set frozen_at=now() where id='{ORG}'; set role authenticated; select set_config('request.jwt.claims','{{\"sub\":\"{U['member']}\",\"role\":\"authenticated\"}}',false); " + upd("organizations", "summary='x'", f"id='{ORG}'"), "ERROR")
check("frozen org can't post updates", "service", f"update organizations set frozen_at=now() where id='{ORG}'; set role authenticated; select set_config('request.jwt.claims','{{\"sub\":\"{U['member']}\",\"role\":\"authenticated\"}}',false); insert into impact_updates (org_id,title,body) values ('{ORG}','Hello','x')", "ERROR")
check("member posts updates when not frozen", "member", f"insert into impact_updates (org_id,title,body) values ('{ORG}','Hello','x'); select 1", "1")
check("staff freeze an organization", "staff", upd("organizations", "frozen_at=now()", f"id='{ORG}'"), "1")

# blog
check("public reads published posts", "service", "insert into blog_posts (slug,title,status,published_at) values ('p-1','Post','published',now()-interval '1 minute'), ('d-1','Draft','draft',null); set role anon; select set_config('request.jwt.claims','{\"role\":\"anon\"}',false); " + cnt("blog_posts"), "1")
check("public can't write posts", "anon", "insert into blog_posts (slug,title) values ('x-1','Nope')", "ERROR")
check("volunteer can't write posts", "vol", "insert into blog_posts (slug,title) values ('x-2','Nope')", "ERROR")
check("staff write posts", "staff", "insert into blog_posts (slug,title) values ('x-3','Yes'); select 1", "1")
check("member can't write posts", "member", "insert into blog_posts (slug,title) values ('x-4','Nope')", "ERROR")

# public
check("anyone can apply", "anon", "insert into applications (org_name,country,city,org_type,mission,contact_name,email,phone) values ('N','K','C','T','m','c','e@x','1'); select 1", "1")
check("an application can't arrive pre-approved", "anon", "insert into applications (org_name,country,city,org_type,mission,contact_name,email,phone,status) values ('N','K','C','T','m','c','e@x','1','approved')", "ERROR")
check("public can't read applications", "anon", cnt("applications"), "0")
check("public can't see an organization that isn't live", "anon", cnt("organizations"), "0")
check("server (service role) can approve", "service", upd("applications", "status='approved'", f"id='{A2}'"), "1")
print(f"\n{fails} failed")
