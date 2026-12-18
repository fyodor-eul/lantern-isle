var e=`[Unit]
Description=The Apache HTTP Server
After=network.target

[Service]
ExecStart=/usr/sbin/httpd -DFOREGROUND
# practice: the SELinux domain it runs in, and the file its ports come from
X-SELinux-Domain=httpd_t
X-SELinux-Listen=/etc/httpd/conf/httpd.conf

[Install]
WantedBy=multi-user.target
`;export{e as default};