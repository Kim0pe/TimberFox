action Tree{
	define entity_type,skill60;
	my.entity_type = 7;
	define counter, skill70;
	define counter_i, skill71;
	define proba, skill72;
	//	define xyz, skill71;
	define hit_by_chicken, skill50;
	
	my.hit_by_sword = 0;
	my.counter = 3;
	my.counter_i = 0;
	
	my.scale_x = 20;
	my.scale_y = 20;
	my.scale_z = 20;
	
	my.passable = off;
	
	trace_mode = ignore_me+use_box+ignore_models;
	result = trace(vector(my.x,my.y,my.z+500),vector(my.x,my.y,my.z-500));	
	//set default height
	my.skill70 = result;
	
	trace_mode = ignore_me+use_box;
	result = trace(vector(my.x,my.y,my.z+500),vector(my.x,my.y,my.z-500));
	
	if(my.skill70 == result){
		my.z = my.z + 500 - result;
	}
	
	while(1){
		TreeHit();
		wait(1);
	}

}


function TreeHit(){
	if(me.hit_by_chicken == 1){
		
		my.proba = int(random(10));
		
		if(my.proba == 5){
				you = ent_create("golden_chix.MDL", Vector(my.x, my.y, my.z+200), Chicken_Fly);
				you.sub_type = 1;
				you = ent_create("golden_chix.MDL", Vector(my.x, my.y, my.z+200), Chicken_Fly);
				you.sub_type = 1;
				you = ent_create("golden_chix.MDL", Vector(my.x, my.y, my.z+200), Chicken_Fly);
				you.sub_type = 1;
			}
		}	
		
		me.hit_by_chicken = 0;
		my.counter_i = 0;
	}
}


//function LeftRight{
	//	//move to left first
	//	if(my.counter == 0){
		//		vec_randomize3(temp);
		//		vec_add(my.xyz, temp);
		//		c_move(me, nullvector, my.xyz*time,  glide);
	//	}
//}
//
//function vec_randomize3(&vec){
	//	vec[0] = random(10) - 5;
	//	vec[1] = random(10) - 5;
	//	vec[2] = 1;
//}