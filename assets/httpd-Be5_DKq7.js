var e=`# Apache configuration (practice simulator: these directives are read; others are ignored)
ServerRoot "/etc/httpd"

# The port to listen on. A port SELinux doesn't know as http_port_t needs:
#   semanage port -a -t http_port_t -p tcp PORT
Listen 80

User apache
Group apache

# Where the pages are. Files must be labelled httpd_sys_content_t (ls -Z; restorecon)
DocumentRoot "/var/www/html"
`;export{e as default};