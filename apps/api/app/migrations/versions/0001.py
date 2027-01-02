"""처음 구조

바로 앞: 없음
"""
import sqlalchemy as sa
from alembic import op

revision = '0001'
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table('ai_cache',
    sa.Column('key', sa.String(length=64), nullable=False),
    sa.Column('task', sa.String(length=40), nullable=False),
    sa.Column('model', sa.String(length=80), nullable=False),
    sa.Column('value', sa.JSON(), nullable=False),
    sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
    sa.PrimaryKeyConstraint('key')
    )
    op.create_table('alumni',
    sa.Column('id', sa.String(length=60), nullable=False),
    sa.Column('position', sa.Integer(), nullable=False),
    sa.Column('active', sa.Boolean(), nullable=False),
    sa.Column('is_example', sa.Boolean(), nullable=False),
    sa.Column('data', sa.JSON(), nullable=False),
    sa.PrimaryKeyConstraint('id')
    )
    op.create_table('chips',
    sa.Column('id', sa.String(length=40), nullable=False),
    sa.Column('position', sa.Integer(), nullable=False),
    sa.Column('name', sa.String(length=80), nullable=False),
    sa.Column('color', sa.String(length=20), nullable=False),
    sa.Column('desc', sa.Text(), nullable=True),
    sa.Column('extra', sa.JSON(), nullable=False),
    sa.PrimaryKeyConstraint('id')
    )
    op.create_table('hidden_texts',
    sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
    sa.Column('text', sa.Text(), nullable=False),
    sa.PrimaryKeyConstraint('id')
    )
    op.create_table('jobs',
    sa.Column('id', sa.String(length=60), nullable=False),
    sa.Column('position', sa.Integer(), nullable=False),
    sa.Column('field', sa.String(length=20), nullable=False),
    sa.Column('name', sa.String(length=120), nullable=False),
    sa.Column('summary', sa.Text(), nullable=True),
    sa.Column('prep', sa.Text(), nullable=True),
    sa.Column('tracks', sa.JSON(), nullable=False),
    sa.Column('source', sa.String(length=200), nullable=True),
    sa.Column('active', sa.Boolean(), nullable=False),
    sa.Column('extra', sa.JSON(), nullable=False),
    sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_jobs_field'), 'jobs', ['field'], unique=False)
    op.create_table('mentors',
    sa.Column('id', sa.String(length=60), nullable=False),
    sa.Column('position', sa.Integer(), nullable=False),
    sa.Column('off', sa.Boolean(), nullable=False),
    sa.Column('views', sa.Integer(), nullable=False),
    sa.Column('data', sa.JSON(), nullable=False),
    sa.PrimaryKeyConstraint('id')
    )
    op.create_table('notices',
    sa.Column('id', sa.String(length=60), nullable=False),
    sa.Column('position', sa.Integer(), nullable=False),
    sa.Column('title', sa.String(length=200), nullable=False),
    sa.Column('kind', sa.String(length=20), nullable=False),
    sa.Column('due', sa.String(length=10), nullable=True),
    sa.Column('chips', sa.JSON(), nullable=False),
    sa.Column('tracks', sa.JSON(), nullable=False),
    sa.Column('posted_at', sa.String(length=10), nullable=True),
    sa.Column('url', sa.String(length=500), nullable=True),
    sa.Column('board', sa.String(length=60), nullable=True),
    sa.Column('ref_id', sa.String(length=120), nullable=True),
    sa.Column('active', sa.Boolean(), nullable=False),
    sa.Column('extra', sa.JSON(), nullable=False),
    sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_notices_kind'), 'notices', ['kind'], unique=False)
    op.create_table('programs',
    sa.Column('id', sa.String(length=60), nullable=False),
    sa.Column('position', sa.Integer(), nullable=False),
    sa.Column('name', sa.String(length=120), nullable=False),
    sa.Column('kind', sa.String(length=20), nullable=False),
    sa.Column('points', sa.Integer(), nullable=False),
    sa.Column('scale', sa.Float(), nullable=False),
    sa.Column('terms', sa.JSON(), nullable=False),
    sa.Column('target', sa.String(length=120), nullable=True),
    sa.Column('confirmed', sa.Boolean(), nullable=False),
    sa.Column('host', sa.String(length=120), nullable=True),
    sa.Column('active', sa.Boolean(), nullable=False),
    sa.Column('extra', sa.JSON(), nullable=False),
    sa.PrimaryKeyConstraint('id')
    )
    op.create_table('reference_blobs',
    sa.Column('key', sa.String(length=60), nullable=False),
    sa.Column('value', sa.JSON(), nullable=False),
    sa.PrimaryKeyConstraint('key')
    )
    op.create_table('rooms',
    sa.Column('key', sa.String(length=90), nullable=False),
    sa.Column('rev', sa.Integer(), nullable=False),
    sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
    sa.PrimaryKeyConstraint('key')
    )
    op.create_table('rule_sets',
    sa.Column('id', sa.String(length=40), nullable=False),
    sa.Column('position', sa.Integer(), nullable=False),
    sa.Column('name', sa.String(length=120), nullable=False),
    sa.Column('total_credits', sa.Integer(), nullable=False),
    sa.Column('category_credits', sa.JSON(), nullable=False),
    sa.Column('points_need', sa.Integer(), nullable=False),
    sa.Column('term_cap', sa.Integer(), nullable=False),
    sa.Column('note', sa.Text(), nullable=True),
    sa.Column('source', sa.Text(), nullable=True),
    sa.Column('admission', sa.String(length=20), nullable=False),
    sa.Column('entry_from', sa.Integer(), nullable=False),
    sa.Column('entry_to', sa.Integer(), nullable=True),
    sa.Column('extra', sa.JSON(), nullable=False),
    sa.PrimaryKeyConstraint('id')
    )
    op.create_table('schedules',
    sa.Column('id', sa.String(length=60), nullable=False),
    sa.Column('title', sa.String(length=120), nullable=False),
    sa.Column('start', sa.Date(), nullable=False),
    sa.Column('end', sa.Date(), nullable=False),
    sa.PrimaryKeyConstraint('id')
    )
    op.create_table('students',
    sa.Column('id', sa.String(length=60), nullable=False),
    sa.Column('persona', sa.String(length=40), nullable=True),
    sa.Column('tagline', sa.String(length=200), nullable=True),
    sa.Column('points', sa.Float(), nullable=False),
    sa.Column('share_scope', sa.String(length=20), nullable=False),
    sa.Column('name', sa.String(length=40), nullable=False),
    sa.Column('entry_year', sa.Integer(), nullable=False),
    sa.Column('admission', sa.String(length=20), nullable=False),
    sa.Column('unit', sa.String(length=40), nullable=False),
    sa.Column('college', sa.String(length=80), nullable=False),
    sa.Column('day_night', sa.String(length=10), nullable=False),
    sa.Column('track1', sa.String(length=40), nullable=True),
    sa.Column('track2', sa.String(length=40), nullable=True),
    sa.Column('current_term', sa.Integer(), nullable=False),
    sa.Column('other_credits', sa.JSON(none_as_null=True), nullable=True),
    sa.Column('other_credits_label', sa.String(length=120), nullable=True),
    sa.Column('profile_extra', sa.JSON(), nullable=False),
    sa.Column('extra', sa.JSON(), nullable=False),
    sa.Column('friend_code', sa.String(length=9), nullable=True),
    sa.Column('settings', sa.JSON(), nullable=False),
    sa.Column('is_example', sa.Boolean(), nullable=False),
    sa.Column('demo_of', sa.String(length=60), nullable=True),
    sa.Column('version', sa.Integer(), nullable=False),
    sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
    sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
    sa.PrimaryKeyConstraint('id'),
    sa.UniqueConstraint('friend_code')
    )
    op.create_index(op.f('ix_students_demo_of'), 'students', ['demo_of'], unique=False)
    op.create_index(op.f('ix_students_entry_year'), 'students', ['entry_year'], unique=False)
    op.create_table('tracks',
    sa.Column('id', sa.String(length=40), nullable=False),
    sa.Column('position', sa.Integer(), nullable=False),
    sa.Column('name', sa.String(length=80), nullable=False),
    sa.Column('college', sa.String(length=80), nullable=False),
    sa.Column('goal', sa.Text(), nullable=True),
    sa.Column('careers', sa.JSON(), nullable=False),
    sa.Column('modules', sa.JSON(), nullable=False),
    sa.Column('certification', sa.JSON(), nullable=False),
    sa.Column('selection_limit', sa.Text(), nullable=True),
    sa.Column('extra', sa.JSON(), nullable=False),
    sa.PrimaryKeyConstraint('id')
    )
    op.create_table('upload_logs',
    sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
    sa.Column('kind', sa.String(length=20), nullable=False),
    sa.Column('filename', sa.String(length=200), nullable=False),
    sa.Column('mode', sa.String(length=20), nullable=False),
    sa.Column('summary', sa.JSON(), nullable=False),
    sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
    sa.PrimaryKeyConstraint('id')
    )
    op.create_table('visits',
    sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
    sa.Column('day', sa.Date(), nullable=False),
    sa.Column('student_key', sa.String(length=80), nullable=False),
    sa.Column('grade', sa.Integer(), nullable=False),
    sa.Column('screen', sa.String(length=60), nullable=False),
    sa.Column('example', sa.Boolean(), nullable=False),
    sa.PrimaryKeyConstraint('id'),
    sa.UniqueConstraint('day', 'student_key', 'screen')
    )
    op.create_index('ix_visits_day', 'visits', ['day'], unique=False)
    op.create_table('ai_calls',
    sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
    sa.Column('student_id', sa.String(length=60), nullable=True),
    sa.Column('task', sa.String(length=40), nullable=False),
    sa.Column('source', sa.String(length=20), nullable=False),
    sa.Column('reason', sa.String(length=80), nullable=True),
    sa.Column('ms', sa.Integer(), nullable=False),
    sa.Column('input_tokens', sa.Integer(), nullable=False),
    sa.Column('output_tokens', sa.Integer(), nullable=False),
    sa.Column('day', sa.Date(), nullable=False),
    sa.ForeignKeyConstraint(['student_id'], ['students.id'], ondelete='SET NULL'),
    sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_ai_calls_day'), 'ai_calls', ['day'], unique=False)
    op.create_index(op.f('ix_ai_calls_student_id'), 'ai_calls', ['student_id'], unique=False)
    op.create_table('courses',
    sa.Column('id', sa.String(length=60), nullable=False),
    sa.Column('position', sa.Integer(), nullable=False),
    sa.Column('name', sa.String(length=120), nullable=False),
    sa.Column('credits', sa.Float(), nullable=False),
    sa.Column('category', sa.String(length=20), nullable=False),
    sa.Column('track_id', sa.String(length=40), nullable=True),
    sa.Column('shared_track_id', sa.String(length=40), nullable=True),
    sa.Column('module', sa.String(length=120), nullable=True),
    sa.Column('grade', sa.Integer(), nullable=False),
    sa.Column('terms', sa.JSON(), nullable=False),
    sa.Column('required', sa.Boolean(), nullable=True),
    sa.Column('prereq', sa.JSON(none_as_null=True), nullable=True),
    sa.Column('confirmed', sa.Boolean(), nullable=False),
    sa.Column('desc', sa.Text(), nullable=True),
    sa.Column('active', sa.Boolean(), nullable=False),
    sa.Column('extra', sa.JSON(), nullable=False),
    sa.ForeignKeyConstraint(['shared_track_id'], ['tracks.id'], ),
    sa.ForeignKeyConstraint(['track_id'], ['tracks.id'], ),
    sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_courses_track_id'), 'courses', ['track_id'], unique=False)
    op.create_table('experiences',
    sa.Column('student_id', sa.String(length=60), nullable=False),
    sa.Column('id', sa.String(length=80), nullable=False),
    sa.Column('position', sa.Integer(), nullable=False),
    sa.Column('ref_id', sa.String(length=120), nullable=False),
    sa.Column('kind', sa.String(length=20), nullable=False),
    sa.Column('title', sa.String(length=200), nullable=False),
    sa.Column('term', sa.Integer(), nullable=False),
    sa.Column('chips', sa.JSON(), nullable=False),
    sa.Column('intention', sa.String(length=20), nullable=False),
    sa.Column('confirmed', sa.Boolean(), nullable=False),
    sa.Column('scale', sa.Float(), nullable=False),
    sa.Column('required', sa.Boolean(), nullable=True),
    sa.Column('role', sa.Text(), nullable=True),
    sa.Column('result', sa.Text(), nullable=True),
    sa.Column('memo', sa.Text(), nullable=True),
    sa.Column('cat', sa.String(length=20), nullable=True),
    sa.Column('extra', sa.JSON(), nullable=False),
    sa.ForeignKeyConstraint(['student_id'], ['students.id'], ondelete='CASCADE'),
    sa.PrimaryKeyConstraint('student_id', 'id')
    )
    op.create_table('friendships',
    sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
    sa.Column('a_id', sa.String(length=60), nullable=False),
    sa.Column('b_id', sa.String(length=60), nullable=False),
    sa.Column('asked_by', sa.String(length=60), nullable=False),
    sa.Column('status', sa.String(length=10), nullable=False),
    sa.Column('a_shows', sa.Boolean(), nullable=False),
    sa.Column('b_shows', sa.Boolean(), nullable=False),
    sa.Column('a_name', sa.String(length=40), nullable=False),
    sa.Column('b_name', sa.String(length=40), nullable=False),
    sa.Column('a_anon', sa.Boolean(), nullable=False),
    sa.Column('b_anon', sa.Boolean(), nullable=False),
    sa.Column('a_about', sa.String(length=160), nullable=False),
    sa.Column('b_about', sa.String(length=160), nullable=False),
    sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
    sa.ForeignKeyConstraint(['a_id'], ['students.id'], ondelete='CASCADE'),
    sa.ForeignKeyConstraint(['b_id'], ['students.id'], ondelete='CASCADE'),
    sa.PrimaryKeyConstraint('id'),
    sa.UniqueConstraint('a_id', 'b_id')
    )
    op.create_index(op.f('ix_friendships_b_id'), 'friendships', ['b_id'], unique=False)
    op.create_table('histories',
    sa.Column('student_id', sa.String(length=60), nullable=False),
    sa.Column('id', sa.String(length=80), nullable=False),
    sa.Column('position', sa.Integer(), nullable=False),
    sa.Column('kind', sa.String(length=20), nullable=False),
    sa.Column('ref_id', sa.String(length=120), nullable=False),
    sa.Column('term', sa.Integer(), nullable=False),
    sa.Column('status', sa.String(length=20), nullable=False),
    sa.Column('grade', sa.String(length=40), nullable=True),
    sa.Column('points', sa.Float(), nullable=True),
    sa.Column('count_as', sa.String(length=20), nullable=True),
    sa.Column('custom_name', sa.String(length=200), nullable=True),
    sa.Column('extra', sa.JSON(), nullable=False),
    sa.ForeignKeyConstraint(['student_id'], ['students.id'], ondelete='CASCADE'),
    sa.PrimaryKeyConstraint('student_id', 'id')
    )
    op.create_index(op.f('ix_histories_ref_id'), 'histories', ['ref_id'], unique=False)
    op.create_table('job_tasks',
    sa.Column('job_id', sa.String(length=60), nullable=False),
    sa.Column('position', sa.Integer(), nullable=False),
    sa.Column('chip_id', sa.String(length=40), nullable=False),
    sa.Column('name', sa.String(length=120), nullable=False),
    sa.Column('weight', sa.Float(), nullable=False),
    sa.ForeignKeyConstraint(['chip_id'], ['chips.id'], ),
    sa.ForeignKeyConstraint(['job_id'], ['jobs.id'], ondelete='CASCADE'),
    sa.PrimaryKeyConstraint('job_id', 'position')
    )
    op.create_index(op.f('ix_job_tasks_chip_id'), 'job_tasks', ['chip_id'], unique=False)
    op.create_table('mentor_requests',
    sa.Column('student_id', sa.String(length=60), nullable=False),
    sa.Column('mentor_id', sa.String(length=60), nullable=False),
    sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
    sa.ForeignKeyConstraint(['mentor_id'], ['mentors.id'], ondelete='CASCADE'),
    sa.ForeignKeyConstraint(['student_id'], ['students.id'], ondelete='CASCADE'),
    sa.PrimaryKeyConstraint('student_id', 'mentor_id')
    )
    op.create_table('mentor_threads',
    sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
    sa.Column('student_id', sa.String(length=60), nullable=False),
    sa.Column('alumni_id', sa.String(length=60), nullable=False),
    sa.Column('topic', sa.String(length=40), nullable=False),
    sa.Column('shows_plan', sa.Boolean(), nullable=False),
    sa.Column('appointment', sa.JSON(none_as_null=True), nullable=True),
    sa.Column('kept', sa.JSON(), nullable=False),
    sa.Column('waiting', sa.Boolean(), nullable=False),
    sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
    sa.ForeignKeyConstraint(['alumni_id'], ['alumni.id'], ondelete='CASCADE'),
    sa.ForeignKeyConstraint(['student_id'], ['students.id'], ondelete='CASCADE'),
    sa.PrimaryKeyConstraint('id'),
    sa.UniqueConstraint('student_id', 'alumni_id')
    )
    op.create_index(op.f('ix_mentor_threads_alumni_id'), 'mentor_threads', ['alumni_id'], unique=False)
    op.create_table('posts',
    sa.Column('id', sa.String(length=60), nullable=False),
    sa.Column('owner_id', sa.String(length=60), nullable=True),
    sa.Column('board', sa.String(length=10), nullable=False),
    sa.Column('track1', sa.String(length=40), nullable=True),
    sa.Column('track2', sa.String(length=40), nullable=True),
    sa.Column('course_id', sa.String(length=60), nullable=True),
    sa.Column('color', sa.String(length=20), nullable=True),
    sa.Column('tag', sa.String(length=20), nullable=False),
    sa.Column('title', sa.String(length=120), nullable=False),
    sa.Column('body', sa.Text(), nullable=False),
    sa.Column('author', sa.String(length=40), nullable=False),
    sa.Column('finished', sa.Boolean(), nullable=True),
    sa.Column('base_replies', sa.Integer(), nullable=False),
    sa.Column('hidden', sa.Boolean(), nullable=False),
    sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
    sa.ForeignKeyConstraint(['owner_id'], ['students.id'], ondelete='SET NULL'),
    sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_posts_board'), 'posts', ['board'], unique=False)
    op.create_index(op.f('ix_posts_course_id'), 'posts', ['course_id'], unique=False)
    op.create_index(op.f('ix_posts_track1'), 'posts', ['track1'], unique=False)
    op.create_table('program_chips',
    sa.Column('program_id', sa.String(length=60), nullable=False),
    sa.Column('chip_id', sa.String(length=40), nullable=False),
    sa.Column('position', sa.Integer(), nullable=False),
    sa.Column('weight', sa.Float(), nullable=False),
    sa.ForeignKeyConstraint(['chip_id'], ['chips.id'], ),
    sa.ForeignKeyConstraint(['program_id'], ['programs.id'], ondelete='CASCADE'),
    sa.PrimaryKeyConstraint('program_id', 'chip_id')
    )
    op.create_index(op.f('ix_program_chips_chip_id'), 'program_chips', ['chip_id'], unique=False)
    op.create_table('roadmaps',
    sa.Column('student_id', sa.String(length=60), nullable=False),
    sa.Column('id', sa.String(length=80), nullable=False),
    sa.Column('position', sa.Integer(), nullable=False),
    sa.Column('name', sa.String(length=120), nullable=False),
    sa.Column('destination', sa.String(length=120), nullable=True),
    sa.Column('track1', sa.String(length=40), nullable=True),
    sa.Column('track2', sa.String(length=40), nullable=True),
    sa.Column('starred', sa.Boolean(), nullable=False),
    sa.Column('future', sa.JSON(), nullable=False),
    sa.Column('assume', sa.JSON(none_as_null=True), nullable=True),
    sa.Column('branch', sa.JSON(none_as_null=True), nullable=True),
    sa.Column('extra', sa.JSON(), nullable=False),
    sa.ForeignKeyConstraint(['student_id'], ['students.id'], ondelete='CASCADE'),
    sa.PrimaryKeyConstraint('student_id', 'id')
    )
    op.create_index(op.f('ix_roadmaps_destination'), 'roadmaps', ['destination'], unique=False)
    op.create_table('roads',
    sa.Column('id', sa.String(length=160), nullable=False),
    sa.Column('position', sa.Integer(), nullable=False),
    sa.Column('owner_id', sa.String(length=60), nullable=True),
    sa.Column('scope_college', sa.String(length=80), nullable=True),
    sa.Column('track1', sa.String(length=40), nullable=True),
    sa.Column('track2', sa.String(length=40), nullable=True),
    sa.Column('destination', sa.String(length=120), nullable=True),
    sa.Column('imports', sa.Integer(), nullable=False),
    sa.Column('badge', sa.String(length=40), nullable=True),
    sa.Column('center', sa.Boolean(), nullable=False),
    sa.Column('data', sa.JSON(), nullable=False),
    sa.Column('posted_at', sa.Date(), nullable=True),
    sa.ForeignKeyConstraint(['owner_id'], ['students.id'], ondelete='CASCADE'),
    sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_roads_owner_id'), 'roads', ['owner_id'], unique=False)
    op.create_index(op.f('ix_roads_track1'), 'roads', ['track1'], unique=False)
    op.create_table('room_members',
    sa.Column('room_key', sa.String(length=90), nullable=False),
    sa.Column('student_id', sa.String(length=60), nullable=False),
    sa.Column('nick', sa.String(length=20), nullable=True),
    sa.Column('anon', sa.Boolean(), nullable=False),
    sa.Column('gone', sa.Boolean(), nullable=False),
    sa.Column('joined_at', sa.DateTime(timezone=True), nullable=False),
    sa.Column('last_read', sa.Integer(), nullable=False),
    sa.Column('seen_at', sa.DateTime(timezone=True), nullable=True),
    sa.Column('typing_at', sa.DateTime(timezone=True), nullable=True),
    sa.ForeignKeyConstraint(['room_key'], ['rooms.key'], ondelete='CASCADE'),
    sa.ForeignKeyConstraint(['student_id'], ['students.id'], ondelete='CASCADE'),
    sa.PrimaryKeyConstraint('room_key', 'student_id'),
    sa.UniqueConstraint('room_key', 'nick')
    )
    op.create_index(op.f('ix_room_members_student_id'), 'room_members', ['student_id'], unique=False)
    op.create_table('room_messages',
    sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
    sa.Column('room_key', sa.String(length=90), nullable=False),
    sa.Column('owner_id', sa.String(length=60), nullable=True),
    sa.Column('author', sa.String(length=40), nullable=False),
    sa.Column('anon', sa.Boolean(), nullable=False),
    sa.Column('tags', sa.JSON(), nullable=False),
    sa.Column('term', sa.String(length=20), nullable=True),
    sa.Column('kind', sa.String(length=8), nullable=False),
    sa.Column('category', sa.String(length=10), nullable=True),
    sa.Column('body', sa.String(length=500), nullable=False),
    sa.Column('plan', sa.JSON(none_as_null=True), nullable=True),
    sa.Column('reply_to', sa.Integer(), nullable=True),
    sa.Column('hidden', sa.Boolean(), nullable=False),
    sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
    sa.ForeignKeyConstraint(['owner_id'], ['students.id'], ondelete='SET NULL'),
    sa.ForeignKeyConstraint(['reply_to'], ['room_messages.id'], ondelete='SET NULL'),
    sa.ForeignKeyConstraint(['room_key'], ['rooms.key'], ondelete='CASCADE'),
    sa.PrimaryKeyConstraint('id')
    )
    op.create_index('ix_room_messages_owner', 'room_messages', ['owner_id', 'created_at'], unique=False)
    op.create_index(op.f('ix_room_messages_reply_to'), 'room_messages', ['reply_to'], unique=False)
    op.create_index('ix_room_messages_room', 'room_messages', ['room_key', 'id'], unique=False)
    op.create_table('showcases',
    sa.Column('id', sa.String(length=32), nullable=False),
    sa.Column('student_id', sa.String(length=60), nullable=False),
    sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
    sa.ForeignKeyConstraint(['student_id'], ['students.id'], ondelete='CASCADE'),
    sa.PrimaryKeyConstraint('id'),
    sa.UniqueConstraint('student_id')
    )
    op.create_table('comments',
    sa.Column('id', sa.String(length=60), nullable=False),
    sa.Column('post_id', sa.String(length=60), nullable=False),
    sa.Column('owner_id', sa.String(length=60), nullable=True),
    sa.Column('author', sa.String(length=40), nullable=False),
    sa.Column('body', sa.Text(), nullable=False),
    sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
    sa.ForeignKeyConstraint(['owner_id'], ['students.id'], ondelete='SET NULL'),
    sa.ForeignKeyConstraint(['post_id'], ['posts.id'], ondelete='CASCADE'),
    sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_comments_post_id'), 'comments', ['post_id'], unique=False)
    op.create_table('course_chips',
    sa.Column('course_id', sa.String(length=60), nullable=False),
    sa.Column('chip_id', sa.String(length=40), nullable=False),
    sa.Column('position', sa.Integer(), nullable=False),
    sa.Column('weight', sa.Float(), nullable=False),
    sa.ForeignKeyConstraint(['chip_id'], ['chips.id'], ),
    sa.ForeignKeyConstraint(['course_id'], ['courses.id'], ondelete='CASCADE'),
    sa.PrimaryKeyConstraint('course_id', 'chip_id')
    )
    op.create_index(op.f('ix_course_chips_chip_id'), 'course_chips', ['chip_id'], unique=False)
    op.create_table('leaves',
    sa.Column('student_id', sa.String(length=60), nullable=False),
    sa.Column('roadmap_id', sa.String(length=80), nullable=False),
    sa.Column('id', sa.String(length=80), nullable=False),
    sa.Column('position', sa.Integer(), nullable=False),
    sa.Column('kind', sa.String(length=20), nullable=False),
    sa.Column('ref_id', sa.String(length=120), nullable=False),
    sa.Column('term', sa.Integer(), nullable=False),
    sa.Column('status', sa.String(length=20), nullable=False),
    sa.Column('count_as', sa.String(length=20), nullable=True),
    sa.Column('extra', sa.JSON(), nullable=False),
    sa.ForeignKeyConstraint(['student_id', 'roadmap_id'], ['roadmaps.student_id', 'roadmaps.id'], ondelete='CASCADE'),
    sa.PrimaryKeyConstraint('student_id', 'roadmap_id', 'id')
    )
    op.create_index(op.f('ix_leaves_ref_id'), 'leaves', ['ref_id'], unique=False)
    op.create_table('mentor_messages',
    sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
    sa.Column('thread_id', sa.Integer(), nullable=False),
    sa.Column('by_student', sa.Boolean(), nullable=False),
    sa.Column('body', sa.String(length=1000), nullable=False),
    sa.Column('meta', sa.JSON(), nullable=False),
    sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
    sa.ForeignKeyConstraint(['thread_id'], ['mentor_threads.id'], ondelete='CASCADE'),
    sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_mentor_messages_thread_id'), 'mentor_messages', ['thread_id'], unique=False)
    op.create_table('message_likes',
    sa.Column('message_id', sa.Integer(), nullable=False),
    sa.Column('student_id', sa.String(length=60), nullable=False),
    sa.ForeignKeyConstraint(['message_id'], ['room_messages.id'], ondelete='CASCADE'),
    sa.ForeignKeyConstraint(['student_id'], ['students.id'], ondelete='CASCADE'),
    sa.PrimaryKeyConstraint('message_id', 'student_id')
    )
    op.create_index(op.f('ix_message_likes_student_id'), 'message_likes', ['student_id'], unique=False)
    op.create_table('message_reports',
    sa.Column('message_id', sa.Integer(), nullable=False),
    sa.Column('student_id', sa.String(length=60), nullable=False),
    sa.Column('reason', sa.String(length=40), nullable=False),
    sa.Column('date', sa.Date(), nullable=False),
    sa.ForeignKeyConstraint(['message_id'], ['room_messages.id'], ondelete='CASCADE'),
    sa.ForeignKeyConstraint(['student_id'], ['students.id'], ondelete='CASCADE'),
    sa.PrimaryKeyConstraint('message_id', 'student_id')
    )
    op.create_table('offerings',
    sa.Column('year', sa.Integer(), nullable=False),
    sa.Column('semester', sa.Integer(), nullable=False),
    sa.Column('course_id', sa.String(length=60), nullable=False),
    sa.Column('confirmed', sa.Boolean(), nullable=False),
    sa.Column('note', sa.Text(), nullable=True),
    sa.ForeignKeyConstraint(['course_id'], ['courses.id'], ondelete='CASCADE'),
    sa.PrimaryKeyConstraint('year', 'semester', 'course_id')
    )
    op.create_table('reports',
    sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
    sa.Column('post_id', sa.String(length=60), nullable=False),
    sa.Column('student_id', sa.String(length=60), nullable=True),
    sa.Column('reason', sa.String(length=40), nullable=False),
    sa.Column('date', sa.Date(), nullable=False),
    sa.ForeignKeyConstraint(['post_id'], ['posts.id'], ondelete='CASCADE'),
    sa.ForeignKeyConstraint(['student_id'], ['students.id'], ondelete='SET NULL'),
    sa.PrimaryKeyConstraint('id'),
    sa.UniqueConstraint('post_id', 'student_id')
    )
    op.create_table('sections',
    sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
    sa.Column('year', sa.Integer(), nullable=False),
    sa.Column('semester', sa.Integer(), nullable=False),
    sa.Column('course_id', sa.String(length=60), nullable=False),
    sa.Column('section', sa.String(length=10), nullable=False),
    sa.Column('day', sa.String(length=2), nullable=True),
    sa.Column('start', sa.String(length=5), nullable=True),
    sa.Column('end', sa.String(length=5), nullable=True),
    sa.Column('online', sa.Float(), nullable=True),
    sa.Column('professor', sa.String(length=60), nullable=True),
    sa.Column('room', sa.String(length=60), nullable=True),
    sa.Column('sample', sa.Boolean(), nullable=False),
    sa.ForeignKeyConstraint(['course_id'], ['courses.id'], ondelete='CASCADE'),
    sa.PrimaryKeyConstraint('id')
    )
    op.create_index('ix_sections_term', 'sections', ['year', 'semester', 'course_id'], unique=False)
    op.create_table('showcase_likes',
    sa.Column('card_id', sa.String(length=32), nullable=False),
    sa.Column('student_id', sa.String(length=60), nullable=False),
    sa.ForeignKeyConstraint(['card_id'], ['showcases.id'], ondelete='CASCADE'),
    sa.ForeignKeyConstraint(['student_id'], ['students.id'], ondelete='CASCADE'),
    sa.PrimaryKeyConstraint('card_id', 'student_id')
    )
    op.create_index(op.f('ix_showcase_likes_student_id'), 'showcase_likes', ['student_id'], unique=False)


def downgrade() -> None:
    op.drop_index(op.f('ix_showcase_likes_student_id'), table_name='showcase_likes')
    op.drop_table('showcase_likes')
    op.drop_index('ix_sections_term', table_name='sections')
    op.drop_table('sections')
    op.drop_table('reports')
    op.drop_table('offerings')
    op.drop_table('message_reports')
    op.drop_index(op.f('ix_message_likes_student_id'), table_name='message_likes')
    op.drop_table('message_likes')
    op.drop_index(op.f('ix_mentor_messages_thread_id'), table_name='mentor_messages')
    op.drop_table('mentor_messages')
    op.drop_index(op.f('ix_leaves_ref_id'), table_name='leaves')
    op.drop_table('leaves')
    op.drop_index(op.f('ix_course_chips_chip_id'), table_name='course_chips')
    op.drop_table('course_chips')
    op.drop_index(op.f('ix_comments_post_id'), table_name='comments')
    op.drop_table('comments')
    op.drop_table('showcases')
    op.drop_index('ix_room_messages_room', table_name='room_messages')
    op.drop_index(op.f('ix_room_messages_reply_to'), table_name='room_messages')
    op.drop_index('ix_room_messages_owner', table_name='room_messages')
    op.drop_table('room_messages')
    op.drop_index(op.f('ix_room_members_student_id'), table_name='room_members')
    op.drop_table('room_members')
    op.drop_index(op.f('ix_roads_track1'), table_name='roads')
    op.drop_index(op.f('ix_roads_owner_id'), table_name='roads')
    op.drop_table('roads')
    op.drop_index(op.f('ix_roadmaps_destination'), table_name='roadmaps')
    op.drop_table('roadmaps')
    op.drop_index(op.f('ix_program_chips_chip_id'), table_name='program_chips')
    op.drop_table('program_chips')
    op.drop_index(op.f('ix_posts_track1'), table_name='posts')
    op.drop_index(op.f('ix_posts_course_id'), table_name='posts')
    op.drop_index(op.f('ix_posts_board'), table_name='posts')
    op.drop_table('posts')
    op.drop_index(op.f('ix_mentor_threads_alumni_id'), table_name='mentor_threads')
    op.drop_table('mentor_threads')
    op.drop_table('mentor_requests')
    op.drop_index(op.f('ix_job_tasks_chip_id'), table_name='job_tasks')
    op.drop_table('job_tasks')
    op.drop_index(op.f('ix_histories_ref_id'), table_name='histories')
    op.drop_table('histories')
    op.drop_index(op.f('ix_friendships_b_id'), table_name='friendships')
    op.drop_table('friendships')
    op.drop_table('experiences')
    op.drop_index(op.f('ix_courses_track_id'), table_name='courses')
    op.drop_table('courses')
    op.drop_index(op.f('ix_ai_calls_student_id'), table_name='ai_calls')
    op.drop_index(op.f('ix_ai_calls_day'), table_name='ai_calls')
    op.drop_table('ai_calls')
    op.drop_index('ix_visits_day', table_name='visits')
    op.drop_table('visits')
    op.drop_table('upload_logs')
    op.drop_table('tracks')
    op.drop_index(op.f('ix_students_entry_year'), table_name='students')
    op.drop_index(op.f('ix_students_demo_of'), table_name='students')
    op.drop_table('students')
    op.drop_table('schedules')
    op.drop_table('rule_sets')
    op.drop_table('rooms')
    op.drop_table('reference_blobs')
    op.drop_table('programs')
    op.drop_index(op.f('ix_notices_kind'), table_name='notices')
    op.drop_table('notices')
    op.drop_table('mentors')
    op.drop_index(op.f('ix_jobs_field'), table_name='jobs')
    op.drop_table('jobs')
    op.drop_table('hidden_texts')
    op.drop_table('chips')
    op.drop_table('alumni')
    op.drop_table('ai_cache')
