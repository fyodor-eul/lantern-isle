var e=`# File contexts (practice simulator). Regular expressions; the last match wins. Your own rules: semanage fcontext -a
/.*                              system_u:object_r:default_t:s0
/etc(/.*)?                       system_u:object_r:etc_t:s0
/usr(/.*)?                       system_u:object_r:usr_t:s0
/bin(/.*)?                       system_u:object_r:bin_t:s0
/usr/bin(/.*)?                   system_u:object_r:bin_t:s0
/usr/sbin(/.*)?                  system_u:object_r:bin_t:s0
/usr/local/bin(/.*)?             system_u:object_r:bin_t:s0
/var(/.*)?                       system_u:object_r:var_t:s0
/var/log(/.*)?                   system_u:object_r:var_log_t:s0
/var/www(/.*)?                   system_u:object_r:httpd_sys_content_t:s0
/var/www/cgi-bin(/.*)?           system_u:object_r:httpd_sys_script_exec_t:s0
/srv(/.*)?                       system_u:object_r:var_t:s0
/tmp(/.*)?                       system_u:object_r:tmp_t:s0
/home(/.*)?                      system_u:object_r:home_root_t:s0
/home/[^/]+(/.*)?                unconfined_u:object_r:user_home_t:s0
/root(/.*)?                      system_u:object_r:admin_home_t:s0
/etc/httpd(/.*)?                 system_u:object_r:httpd_config_t:s0
/var/log/httpd(/.*)?             system_u:object_r:httpd_log_t:s0
/etc/ssh(/.*)?                   system_u:object_r:etc_t:s0
`;export{e as default};