const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing SUPABASE_URL or SUPABASE_KEY in .env');
}

const supabase = createClient(supabaseUrl, supabaseKey);

// --- Operations ---

// Users
const findUser = async (username, password) => {
    const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('username', username)
        .eq('password', password) // Note: In production, hash passwords!
        .single();

    if (error && error.code !== 'PGRST116') { // PGRST116 is "Relation not found" or no rows
        throw error;
    }
    return data;
};

const createUser = async (username, password) => {
    const id = Date.now().toString(); // Simple ID generation

    // Check existing
    const { data: existing } = await supabase
        .from('users')
        .select('id')
        .eq('username', username)
        .single();

    if (existing) throw new Error('Username already exists');

    const { data, error } = await supabase
        .from('users')
        .insert([{ id, username, password }])
        .select()
        .single();

    if (error) throw error;
    return data;
};

// Schedules
const getSchedules = async (userId) => {
    let query = supabase.from('schedules').select('*');
    if (userId) {
        query = query.eq('user_id', userId);
    }
    const { data, error } = await query;
    if (error) throw error;
    return data;
};

const createSchedule = async (scheduleData) => {
    const id = Date.now().toString();
    const { user_id, course_name, room, lecturer, day, start_time, end_time, type } = scheduleData;

    const { data, error } = await supabase
        .from('schedules')
        .insert([{
            id, user_id, course_name, room, lecturer, day, start_time, end_time, type
        }])
        .select()
        .single();

    if (error) throw error;
    return data;
};

const deleteSchedule = async (id) => {
    const { error } = await supabase
        .from('schedules')
        .delete()
        .eq('id', id);

    if (error) throw error;
    return true;
};

// Tasks
const getTasks = async (userId) => {
    let query = supabase.from('tasks').select('*');
    if (userId) {
        query = query.eq('user_id', userId);
    }
    const { data, error } = await query;
    if (error) throw error;
    return data;
};

const createTask = async (taskData) => {
    const id = Date.now().toString();
    const { user_id, title, course, date, priority, notes } = taskData;

    const { data, error } = await supabase
        .from('tasks')
        .insert([{
            id, user_id, title, course, date, priority, notes, completed: false
        }])
        .select()
        .single();

    if (error) throw error;
    return data;
};

const updateTask = async (id, updates) => {
    const { data, error } = await supabase
        .from('tasks')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

    if (error) throw error;
    return data;
};

const deleteTask = async (id) => {
    const { error } = await supabase
        .from('tasks')
        .delete()
        .eq('id', id);

    if (error) throw error;
    return true;
};

module.exports = {
    findUser,
    createUser,
    getSchedules,
    createSchedule,
    deleteSchedule,
    getTasks,
    createTask,
    updateTask,
    deleteTask
};
