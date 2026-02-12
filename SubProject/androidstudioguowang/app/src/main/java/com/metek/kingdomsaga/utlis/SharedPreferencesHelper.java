package com.metek.kingdomsaga.utlis;

import android.content.Context;
import android.content.SharedPreferences;

import java.util.Map;

/**
 * SharedPreferences工具类
 */
public class SharedPreferencesHelper {

    private SharedPreferences sharedPreferences;

    private SharedPreferences.Editor editor;

    /**
     * 保存的文件名
     */
    private final String SP_NAME = "hhxyzw";

    /**
     * 是否第一次弹窗
     */
    private final String FIRST_OPEN = "FIRST_OPEN";



    public SharedPreferencesHelper(Context context) {
        sharedPreferences = context.getSharedPreferences(SP_NAME,
                Context.MODE_PRIVATE);
        editor = sharedPreferences.edit();

    }


    /**
     * 存储
     */
    public void put(String key, Object object) {
        if (object instanceof String) {
            editor.putString(key, (String) object);
        } else if (object instanceof Integer) {

        } else if (object instanceof Boolean) {
            editor.putBoolean(key, (Boolean) object);
        } else if (object instanceof Float) {
            editor.putFloat(key, (Float) object);
        } else if (object instanceof Long) {
            editor.putLong(key, (Long) object);
        } else {
            editor.putString(key, object.toString());
        }

        editor.commit();
    }





    /**
     * 获取保存的数据
     * @param key
     * @param defaultObject
     * @return
     */
    public Object getSharedPreference(String key, Object defaultObject) {
        if (defaultObject instanceof String) {
            return sharedPreferences.getString(key, (String) defaultObject);
        } else if (defaultObject instanceof Integer) {
            return sharedPreferences.getInt(key, (Integer) defaultObject);
        } else if (defaultObject instanceof Boolean) {
            return sharedPreferences.getBoolean(key, (Boolean) defaultObject);
        } else if (defaultObject instanceof Float) {
            return sharedPreferences.getFloat(key, (Float) defaultObject);
        } else if (defaultObject instanceof Long) {
            return sharedPreferences.getLong(key, (Long) defaultObject);
        } else {
            return sharedPreferences.getString(key, null);
        }
    }


    /**
     * SP中写入是否第一次打开弹窗
     *
     * @param values 值
     */
    public void putFirstInfo(Boolean values) {
        put(FIRST_OPEN,values);
    }


    /**
     * SP中读取是否第一次打开弹窗
     * @return values 值 true不是第一次打开 false 第一次打开
     */
    public Boolean getFirstInfo(){

        Boolean values = (Boolean) getSharedPreference(FIRST_OPEN,false);

        return values;
    }








    /**
     * 移除某个key值已经对应的值
     * @param key
     */
    public void remove(String key) {
        editor.remove(key);
        editor.commit();
    }





    /**
     * 清除所有数据
     */
    public void clear() {
        editor.clear();
        editor.commit();
    }





    /**
     * 查询某个key是否存在
     * @param key
     * @return
     */
    public Boolean contain(String key) {
        return sharedPreferences.contains(key);
    }






    /**
     * 返回所有的键值对
     * @return
     */
    public Map<String, ?> getAll() {
        return sharedPreferences.getAll();
    }

}

