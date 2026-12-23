var t_v[3];
var t_v2[3];
var t_c[3];
var a_v[3];
var radar_s = 100;

PANEL radar = {
	bmap = "radar.tga";
	pos_x = 1100;size_x = 128;//red = 2;green = 3;blue = 4;
	pos_y = 32;size_y = 128;
	flags = LIGHT | VISIBLE | TRANSLUCENT;
}

var bound_max = 16;
var bound_wpx[17];
var bound_wpy[17];
var bound_temp;
var t_i;


function draw_self()
{
	vec_set(t_v,my.x);
	vec_sub(t_v,camera.x);
	vec_scale(t_v,1/radar_s);
	vec_set(t_c,vector(96,224,96));
	vec_set(t_v2,vector(radar.pos_x+radar.size_x/2,radar.pos_y+radar.size_y/2,0));
	vec_set(a_v,t_v);
	a_v.x = (t_v.y*cos(camera.pan)+t_v.x*cos(camera.pan+90))*-1;
	a_v.y = (t_v.y*sin(camera.pan)+t_v.x*sin(camera.pan+90))*-1;
	vec_add(a_v,t_v2);
	draw_line(vector(a_v.x-2,a_v.y,0),NULL,100);draw_line(vector(a_v.x-2,a_v.y,0),t_c,100);
	draw_line(vector(a_v.x,a_v.y-2,0),t_c,100);draw_line(vector(a_v.x+2,a_v.y,0),t_c,100);
	draw_line(vector(a_v.x,a_v.y+2,0),t_c,100);draw_line(vector(a_v.x-2,a_v.y,0),t_c,100);
}

function draw_unit()
{
	vec_set(t_v,my.x);
	vec_sub(t_v,camera.x);
	vec_scale(t_v,1/radar_s);
	vec_set(t_c,vector(96,224,96));
	vec_set(t_v2,vector(radar.pos_x+radar.size_x/2,radar.pos_y+radar.size_y/2,0));
	vec_set(a_v,t_v);
	a_v.x = (t_v.y*cos(camera.pan)+t_v.x*cos(camera.pan+90))*-1;
	a_v.y = (t_v.y*sin(camera.pan)+t_v.x*sin(camera.pan+90))*-1;
	vec_add(a_v,t_v2);
	draw_line(vector(a_v.x-2,a_v.y,0),NULL,100);draw_line(vector(a_v.x-2,a_v.y,0),vector(0,0,255),100);
	draw_line(vector(a_v.x,a_v.y-2,0),vector(0,0,255),100);draw_line(vector(a_v.x+2,a_v.y,0),vector(0,0,255),100);
	draw_line(vector(a_v.x,a_v.y+2,0),vector(0,0,255),100);draw_line(vector(a_v.x-2,a_v.y,0),vector(0,0,255),100);
}

function draw_blackfox()
{
	vec_set(t_v,my.x);
	vec_sub(t_v,camera.x);
	vec_scale(t_v,1/radar_s);
	vec_set(t_c,vector(96,224,96));
	vec_set(t_v2,vector(radar.pos_x+radar.size_x/2,radar.pos_y+radar.size_y/2,0));
	vec_set(a_v,t_v);
	a_v.x = (t_v.y*cos(camera.pan)+t_v.x*cos(camera.pan+90))*-1;
	a_v.y = (t_v.y*sin(camera.pan)+t_v.x*sin(camera.pan+90))*-1;
	vec_add(a_v,t_v2);
	draw_line(vector(a_v.x-2,a_v.y,0),NULL,100);draw_line(vector(a_v.x-2,a_v.y,0),vector(95,150,180),100);
	draw_line(vector(a_v.x,a_v.y-2,0),vector(95,150,180),100);draw_line(vector(a_v.x+2,a_v.y,0),vector(95,150,180),100);
	draw_line(vector(a_v.x,a_v.y+2,0),vector(95,150,180),100);draw_line(vector(a_v.x-2,a_v.y,0),vector(95,150,180),100);
}
