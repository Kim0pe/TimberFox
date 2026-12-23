var walk_percentage = 0;
var rotation_percentage = 0;

function vec_randomize(&vec){
	vec[0] = random(1) - 0.5;
	vec[1] = random(1) - 0.5;
	vec[2] = 1;
}

action Chicken_Fly{
	
	define direction, skill20;
	//define max_z, 75;
	define DOWN,0;	
	define UP,1;
	define STOP,2;
	
	define entity_type, skill60;
	define sub_type, skill61;
	define chick_land_z, skill10;
	define chick_check_up, skill11;
	define chick_check_down, skill12;
	define max_z, skill13;
	
	define move_x, skill91;
	define move_y, skill92;
	define move_z, skill93;
	define ran_x, skill94;
	define ran_y, skill95;
	define ran_z, skill96;
	define force_z, skill97;
	define velocity_z, skill97;
	define z_offset, skill99;
	define gravity skill81;
	define old_x, skill82;
	define old_y, skill83;
	//Check if chicken is being sucked
	define chick_contact_flag, skill72;
	my.chick_contact_flag = 0;
	//check if chicken is being destroy
	define chick_destroyed, skill73;
	my.chick_destroyed = 0;
	define chick_counter, skill74;
	my.chick_counter = 0;
	define CANSUCK, skill50;
	
	
	define noMove, skill70;
	my.noMove = 0;
	
	my.entity_type = 2;
	my.scale_x = 0.8;
	my.scale_y = 0.8;
	my.scale_z = 0.8;
	my.gravity = 6; 
	my.direction = STOP;
	my.transparent = ON;
	my.alpha = 0;
	my.max_z = my.z + 75;
	
	my.PASSABLE = on;
	my.SHADOW = on;
	my.ENABLE_SCAN = ON;
	change_direction();
	
	my.trigger_range = 5;
	my.ENABLE_trigger = ON;
	my.EVENT = sucking_trigger;
	
	
	vec_randomize(temp);
	vec_set(my.skill22,temp);
	my.direction = UP;
	handle_flying();
	
}

function handle_flying(){
	my.passable = ON;
	my.CANSUCK = 0;
	chicken_appear();
	
	
	while(my.direction != STOP){	
		//Moving Up
		if(my.direction == UP){
			c_move(my, vector(my.skill22*time*2, my.skill23*time*2, my.skill24*time*2), nullvector, use_aabb | glide);
			
			chicken_rotation();
			animate_chickenFly();
			
			if(my.z >= my.max_z){
				//make it move down
				my.direction = DOWN;
			}
		}
		
		//Moving Down
		if(my.direction == DOWN){
			
			c_move(my, Vector((my.skill22*8)*time, (my.skill23*8)*time, -(my.skill24*4)*time), nullvector,  use_aabb | glide );
			animate_chickenFly();
			
			trace_mode = ignore_me+use_box+ignore_models;
			result = trace(vector(my.x,my.y,my.z),vector(my.x,my.y,my.z-10));	
			//set default height
			my.chick_land_z = my.z - result;
			//trace_mode = ignore_me+use_box;
			//result = trace(vector(my.x,my.y,my.z),vector(my.x,my.y,-200));
			
			if(result > 0){//if(my.z <= my.skill21)	
				//make it stop
				my.passable = OFF;
				my.z = my.chick_land_z;
				//my.z = my.skill21;
				my.direction = STOP;
				my.CANSUCK = 1;
				randomChick();	// randomise chicken movement
				break;
			}
		}
		
		wait(1);
	}
}

function randomChick(){
	
	
	my.PASSABLE = off;
	my.z_offset = 6;
	my.gravity =6;
	while(1)
	{	
		handle_gravity2();///
		chicken_moveAndradar();
		animate_chickenWalk();
		wait(1);
		
	}
}

function chicken_appear(){
	while (my.alpha <= 100){
		my.alpha += 10*time*2;
		wait(1);
	}
	my.transparent = OFF;
}

function chicken_moveAndradar(){
	
	if(my.noMove == 0)
	{
		
		if ((vec_dist(my.x,my.ran_x)>768 || vec_dist(my.y,my.ran_y)>768) && (my.x <900 && my.x >-900 && my.y >-900 && my.y <900) && (vec_dist(my.old_x, my.x) !=0 && vec_dist(my.old_y, my.y) !=0)){
			
			vec_set(t_v,my.ran_x);
			vec_sub(t_v,my.x);
			vec_to_angle(my.pan,t_v);
			
			// rotate to the correct position
			c_move(my,nullvector,vector(my.move_x,my.move_y,my.move_z),IGNORE_PASSABLE | glide);
			c_rotate(my, vector(90,0,0), IGNORE_YOU);	
			c_scan(my.x,my.pan,vector(300,300,300),scan_ents | scan_limit | ignore_me);
			if(you != null){
				if(you.entity_type == 3){
					change_direction();
				}
			}
			my.old_x = int(my.x);
			my.old_y = int(my.y);
			

			result = trace(vector(my.x+my.move_x,my.y+my.move_y,my.z + my.z_offset),vector(my.x+my.move_x,my.y+my.move_y,my.z - 4000));
			IF (result < 0) { my.z -= result-6; my.velocity_z = 0; }
			//end of testing
			
		}
		else{
			change_direction();
			
			result = trace(vector(my.x+my.move_x,my.y+my.move_y,my.z + my.z_offset),vector(my.x+my.move_x,my.y+my.move_y,my.z - 4000));
			IF (result < 0) { my.z -= result; my.velocity_z = 0; }
		}
		
		if (vec_dist(my.x,camera.x)<radar.size_x*radar_s/2){
			// draw radar
			draw_unit();
		} 
	}
}

function chicken_rotation(){
	rotation_percentage += 1;
	rotation_percentage %= 360;
	c_rotate(my, vector(rotation_percentage*time,0,0), IGNORE_YOU);
}

function animate_chickenFly()
{
	ent_animate(my, "fly", walk_percentage, anm_cycle); // "walk" animation loop
	walk_percentage += 30 * time_step; // 3 = animation speed for "walk"
}

function animate_chickenWalk()
{
	ent_animate(my, "walk", walk_percentage, anm_cycle); // "walk" animation loop
	walk_percentage += 30 * time_step; // 3 = animation speed for "walk"
}

FUNCTION handle_gravity2() {
	trace_mode = ignore_me+ignore_passable+use_box+ignore_models;
	result = trace(vector(my.x+my.move_x,my.y+my.move_y,my.z + my.z_offset),vector(my.x+my.move_x,my.y+my.move_y,my.z - 4000));
	IF (result < 3) {
		my.force_z = -1 * result;
		} ELSE {
		my.force_z -= 6 * time;
		my.force_z = max(-30,my.force_z);
	}
	my.velocity_z += (time * my.force_z) - (min(time*0.7,1) * my.velocity_z);
	my.move_z = (my.velocity_z+30)  * time;
	
}
Function change_direction(){
	my.ran_x = random(2048)-1024;
	my.ran_y = random(2048)-1024;
	my.ran_z = my.move_z;
	my.move_x = my.ran_x - my.x;
	if(my.move_x <0){
		my.move_x = -3;
	}
	else{
		my.move_x = 3;
	}
	my.move_y = my.ran_y - my.y;
	if(my.move_y <0){
		my.move_y = -3;
	}
	else{
		my.move_y = 3;
	}

}

