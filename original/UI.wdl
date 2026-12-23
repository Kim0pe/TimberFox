var gametime = 200;
var timeleft = gametime;
var pauseGame = 0;
var panel1 = 0;
var pauseHolder = 0;

var CPU_pts_factor = 1; //factor at which black fox's pts increases
var CPU_pts_rate = -1; //rate, in seconds, at which black fox's pts increase

var bigGunInfo_flag = 0;
var malletInfo_flag = 0;
var pwrUpInfo_flag = 0;

var gunShow_y = 10;
var gunHide_y = 900;
var pwrShow_y = 100;
var pwrHide_y = 900;

String str_score;

//***********************************
//
// Declaring image names
//
//***********************************

//main panels
bmap left_img = "bmps\\left.bmp";
bmap right_img = "bmps\\right.bmp";
bmap top_img = "bmps\\top2.bmp";

//weapons
bmap bigOn_img = "bmps\\BigOn.bmp";
bmap bigOff_img = "bmps\\BigOff.bmp";
bmap bigOver_img = "bmps\\BigOver.bmp";

bmap normOn_img = "bmps\\NormOn.bmp";
bmap normOff_img = "bmps\\NormOff.bmp";
bmap normOver_img = "bmps\\NormOver.bmp";

bmap superOn_img = "bmps\\SuperOn.bmp";
bmap superOff_img = "bmps\\SuperOff.bmp";
bmap superOver_img = "bmps\\SuperOver.bmp";

bmap mallOn_img = "bmps\\mallOn.bmp";
bmap mallOff_img = "bmps\\mallOff.bmp";
bmap mallOver_img = "bmps\\mallOver.bmp";

//power ups
bmap spdOn_img = "bmps\\greenOn.bmp";
bmap spdOff_img = "bmps\\greenOff.bmp";
bmap spdOver_img = "bmps\\greenOver.bmp";

bmap invinOn_img = "bmps\\redOn.bmp";
bmap invinOff_img = "bmps\\redOff.bmp";
bmap invinOver_img = "bmps\\redOn.bmp";

bmap invisOn_img = "bmps\\yellOn.bmp";
bmap invisOff_img = "bmps\\yellOff.bmp";
bmap invisOver_img = "bmps\\yellOver.bmp";

bmap dblOn_img = "bmps\\blueOn.bmp";
bmap dblOff_img = "bmps\\blueOff.bmp";
bmap dblOver_img = "bmps\\blueOver.bmp";

bmap wpnUpOn_img = "bmps\\whiteOn.bmp";
bmap wpnUpOff_img = "bmps\\whiteOff.bmp";
bmap wpnUpOver_img = "bmps\\whiteOver.bmp";

bmap noneOn_img = "bmps\\noneOn.bmp";
bmap noneOff_img = "bmps\\noneOff.bmp";
bmap noneOver_img = "bmps\\noneOver.bmp";

bmap red_arrow = "bmps\\wpn_select_arrow.bmp";

// Info panels
bmap el_sucka_img = "bmps\\el_sucka.bmp";
bmap el_basher_img = "bmps\\el_basher.bmp";
bmap spdup_img = "bmps\\greenPwr.bmp";
bmap invin_img = "bmps\\redPwr.bmp";
bmap invis_img = "bmps\\yellPwr.bmp";
bmap dbl_img 	= "bmps\\bluePwr.bmp";
bmap wpnUp_img = "bmps\\whitePwr.bmp";
bmap none_img  = "bmps\\noPwr.bmp";

//Ending Score Panels
bmap winner_img = "bmps\\WinnerScn.bmp";
bmap loser_img = "bmps\\LoserScn.bmp";
bmap highscore_img = "bmps\\HighScoreScn.bmp";

bmap exit_Button = "exit.bmp"; 
bmap exit_Button_over = "exit_over.bmp"; 
bmap restart_Button = "restart.bmp"; 
bmap restart_Button_over = "restart_over.bmp";

//*****************************************
//
//Declaration of fonts
//
//*****************************************

font arial_36 = "Arial", 1, 36;
font arial_28 = "Arial", 1, 28;
font arial_20 = "Arial", 1, 20;
font arial_14 = "Arial", 1, 14;

//*****************************************
//
//Bind Keys to functions
//
//*****************************************

on_ctrl = mouse_toggle();
on_f1 = help_menu();
//on_f2 = pause_toggle();
//on_f3 = showWinner();
//on_f4 = showLoser();
//on_f5 = removeScorePanel();
on_f9 = showhighscore();
on_space = pause_toggle();

//*****************************************
//
//Bottom left panel + functions
//
//*****************************************
PANEL btm_left_pan
{
	bmap = left_img;   
	digits 60, 20, "%0.f White", arial_28, 1, WHITE_CHIX;
	digits 60, 50, "%0.f Red", arial_28, 1, RED_CHIX;
	digits 60, 80, "%0.f Gold", arial_28, 1, Gold_CHIX;
	digits 60, 110, "%0.f Black", arial_28, 1, BLACK_CHIX;
	//flags = VISIBLE;
}

//*****************************************
//
//Bottom right panel + functions
//
//*****************************************
panel btm_right_pan
{
	bmap = right_img; 
	button = 20, 10, 	bigOn_img, 		bigOff_img, 	bigOver_img, 	select_gun, 		all_off, 	bigGun_touch;
	button = 20, 900, normOn_img, 	normOff_img, 	normOver_img, 	null, 				null, 			null;
	button = 20, 900, superOn_img, 	superOff_img, 	superOver_img, null, 				null, 			null;
	
	button = 20, 55,	mallOn_img, 	mallOff_img, 	mallOver_img, 	select_mallet, 	all_off, 	mallet_touch;
	
	//	button = 20, 900, spdOn_img, 		spdOff_img, 	spdOver_img, 	showInvis, 		all_off, 			spdUp_touch;
	//	button = 20, 900, invisOn_img, 	invisOff_img, 	invisOver_img, showInvin, 	all_off, 			invisible_touch;
	//	button = 20, 900, invinOn_img, 	invinOff_img, 	invinOver_img, showDbl, 	all_off, 			invincible_touch;
	//	button = 20, 900, dblOn_img, 		dblOff_img, 	dblOver_img, 	showwpnUp, 	all_off, 			dblPt_touch;
	//	button = 20, 900, wpnUpOn_img, 	wpnUpOff_img, 	wpnUpOver_img, showNone, 	all_off, 			wpnUp_touch;
	//	button = 20, 100, noneOn_img,		noneOff_img, 	noneOver_img, 	showSpd, 	all_off, 			none_touch;

	button = 20, 900, spdOn_img, 		spdOff_img, 	spdOver_img, 	null, 	all_off, 			spdUp_touch;
	button = 20, 900, invisOn_img, 	invisOff_img, 	invisOver_img, null, 	all_off, 			invisible_touch;
	button = 20, 900, invinOn_img, 	invinOff_img, 	invinOver_img, null, 	all_off, 			invincible_touch;
	button = 20, 900, dblOn_img, 		dblOff_img, 	dblOver_img, 	null, 	all_off, 			dblPt_touch;
	button = 20, 900, wpnUpOn_img, 	wpnUpOff_img, 	wpnUpOver_img, null, 	all_off, 			wpnUp_touch;
	button = 20, 100, noneOn_img,		noneOff_img, 	noneOver_img, 	null, 	all_off, 			none_touch;
	
	digits = 65, 10, 	"Big Sucker", 		arial_20, 1, 0;
	digits = 65, 55, 	"Mallet", 			arial_20, 1, 0;
	
	digits = 65, 900, "Speed x2", 		arial_20, 1, 0;
	digits = 65, 900, "Blinded", 			arial_20, 1, 0;
	digits = 65, 900, "Invincible", 		arial_20, 1, 0;
	digits = 65, 900, "Double Pts", 		arial_20, 1, 0;
	digits = 65, 900, "Weapon Up", 		arial_20, 1, 0;
	digits = 65, 100, "No Power Up", 	arial_20, 1, 0;
	
	//flags = VISIBLE;
}
panel end_game{
	bmap = exit_Button;
	button = 0, 0, 	exit_Button, 		exit_Button, 	exit_Button_over, 	quit, 		null, 	null;
	pos_x = 256;
	pos_y = 300;
	alpha = 100;
	layer = 9;
	
}
panel end_game2{
	bmap = restart_Button;
	button = 0, 0, 	restart_Button, 		restart_Button, 	restart_Button_over, 	main_restart_game, 		null, 	null;
	pos_x = 600;
	pos_y = 300;
	alpha = 100;
	layer = 9;
	
}
function showSpd{
	clearPwrBtn();
	pan_setpos(btm_right_pan, 3, 4, vector(20, 100, 0));
	pan_setpos(btm_right_pan, 1, 2, vector(65, 100, 0));
}

function showInvis{
	clearPwrBtn();
	pan_setpos(btm_right_pan, 3, 5, vector(20, 100, 0));
	pan_setpos(btm_right_pan, 1, 3, vector(65, 100, 0));
}

function showInvin{
	clearPwrBtn();
	pan_setpos(btm_right_pan, 3, 6, vector(20, 100, 0));
	pan_setpos(btm_right_pan, 1, 4, vector(65, 100, 0));
}

function showDbl{
	clearPwrBtn();
	pan_setpos(btm_right_pan, 3, 7, vector(20, 100, 0));
	pan_setpos(btm_right_pan, 1, 5, vector(65, 100, 0));
}

function showWpnUp{
	clearPwrBtn();
	pan_setpos(btm_right_pan, 3, 8, vector(20, 100, 0));
	pan_setpos(btm_right_pan, 1, 6, vector(65, 100, 0));
}

function showNone{
	clearPwrBtn();
	pan_setpos(btm_right_pan, 3, 9, vector(20, 100, 0));
	pan_setpos(btm_right_pan, 1, 7, vector(65, 100, 0));
}

function clearPwrBtn { //btns 5-10
	pan_setpos(btm_right_pan, 3, 5, vector(20, 900, 0));
	pan_setpos(btm_right_pan, 3, 6, vector(20, 900, 0));
	pan_setpos(btm_right_pan, 3, 7, vector(20, 900, 0));
	pan_setpos(btm_right_pan, 3, 8, vector(20, 900, 0));
	pan_setpos(btm_right_pan, 3, 9, vector(20, 900, 0));
	pan_setpos(btm_right_pan, 3, 4, vector(20, 900, 0));
	
	
	pan_setpos(btm_right_pan, 1, 3, vector(65, 900, 0));
	pan_setpos(btm_right_pan, 1, 4, vector(65, 900, 0));
	pan_setpos(btm_right_pan, 1, 5, vector(65, 900, 0));
	pan_setpos(btm_right_pan, 1, 6, vector(65, 900, 0));
	pan_setpos(btm_right_pan, 1, 7, vector(65, 900, 0));
	pan_setpos(btm_right_pan, 1, 2, vector(65, 900, 0));
}

//*****************************************
//
//Weapon pointer panel (Arrow) + functions
//
//*****************************************
panel red_ptr {
	bmap = red_arrow;
	layer = 8;
	flags = overlay;
}

function select_gun {
	red_ptr.pos_y = (screen_size.y - bmap_height(btm_right_pan.bmap) + 20);
}

function select_mallet {
	red_ptr.pos_y = (screen_size.y - bmap_height(btm_right_pan.bmap) + 65);
}

//*****************************************
//
//Top panel + functions
//
//*****************************************
Panel main_pn
{
	bmap = top_img;
	digits 60, 10, "%000.f pt", arial_28, 1, TOTAL_CHIX;
	digits 430, 10, "%-000.f pt", arial_28, 1, blackfox_pts;
	digits 280, 10, "%-0.f s", arial_28, 1, timeleft;
	
	//button = 20, 20,  bigOn_img, bigOff_img, bigOver_img, btn_pressed, btn_off, btn_touch;
	
	//flags = visible;
}

//*****************************************
//
//Weapon Info Panels + functions
//
//*****************************************
panel bigGunInfo_pn
{
	bmap = el_sucka_img;
	pos_x = 0;
	pos_y = -500;
	
	layer = 9;
	flags = overlay;
}

panel malletInfo_pn
{
	bmap = el_basher_img;
	pos_x = 0;
	pos_y = -500;

	layer = 9;
	flags = overlay;
}

function bigGun_touch {
	bigGunInfo_flag = 1;
	while(bigGunInfo_flag == 1){
		bigGunInfo_pn.pos_x = pointer.x - bmap_width(bigGunInfo_pn.bmap) - 3;
		bigGunInfo_pn.pos_y = pointer.y - bmap_height(bigGunInfo_pn.bmap) - 3;
		wait(1);
	}
}

function mallet_touch {
	malletInfo_flag = 1;
	while(malletInfo_flag == 1){
		malletInfo_pn.pos_x = pointer.x - bmap_width(malletInfo_pn.bmap) - 3;
		malletInfo_pn.pos_y = pointer.y - bmap_height(malletInfo_pn.bmap) - 3;
		wait(1);
	}
}

//*****************************************
//
//Power up Info Panels + functions
//
//*****************************************

panel spdUpInfo_pn{
	bmap = spdUp_img;
	pos_x = 0;
	pos_y = -500;
	layer = 9;
	//flags = visible;
}

function spdUp_touch {
	pwrUpInfo_flag = 1;
	while(pwrUpInfo_flag == 1){
		spdUpInfo_pn.pos_x = pointer.x - bmap_width(spdUpInfo_pn.bmap) - 3;
		spdUpInfo_pn.pos_y = pointer.y - bmap_height(spdUpInfo_pn.bmap) - 3;
		wait(1);
	}
}

panel noneInfo_pn{
	bmap = none_img;
	pos_x = 0;
	pos_y = -500;
	layer = 9;
	//flags = visible;
}

function none_touch {
	pwrUpInfo_flag = 1;
	while(pwrUpInfo_flag == 1){
		noneInfo_pn.pos_x = pointer.x - bmap_width(noneInfo_pn.bmap) - 3;
		noneInfo_pn.pos_y = pointer.y - bmap_height(noneInfo_pn.bmap) - 3;
		wait(1);
	}
}

panel invincibleInfo_pn{
	bmap = invin_img;
	pos_x = 0;
	pos_y = -500;
	layer = 9;
	//flags = visible;
}

function invincible_touch {
	pwrUpInfo_flag = 1;
	while(pwrUpInfo_flag == 1){
		invincibleInfo_pn.pos_x = pointer.x - bmap_width(invincibleInfo_pn.bmap) - 3;
		invincibleInfo_pn.pos_y = pointer.y - bmap_height(invincibleInfo_pn.bmap) - 3;
		wait(1);
	}
}

panel invisibleInfo_pn{
	bmap = invis_img;
	pos_x = 0;
	pos_y = -500;
	layer = 9;
	//flags = visible;
}

function invisible_touch {
	pwrUpInfo_flag = 1;
	while(pwrUpInfo_flag == 1){
		invisibleInfo_pn.pos_x = pointer.x - bmap_width(invisibleInfo_pn.bmap) - 3;
		invisibleInfo_pn.pos_y = pointer.y - bmap_height(invisibleInfo_pn.bmap) - 3;
		wait(1);
	}
}

panel wpnUpInfo_pn{
	bmap = wpnUp_img;
	pos_x = 0;
	pos_y = -500;
	layer = 9;
	//flags = visible;
}

function wpnUp_touch {
	pwrUpInfo_flag = 1;
	while(pwrUpInfo_flag == 1){
		wpnUpInfo_pn.pos_x = pointer.x - bmap_width(wpnUpInfo_pn.bmap) - 3;
		wpnUpInfo_pn.pos_y = pointer.y - bmap_height(wpnUpInfo_pn.bmap) - 3;
		wait(1);
	}
}

panel dblPtInfo_pn{
	bmap = dbl_img;
	pos_x = 0;
	pos_y = -500;
	layer = 9;
	//flags = visible;
}

function dblPt_touch {
	pwrUpInfo_flag = 1;
	while(pwrUpInfo_flag == 1){
		dblPtInfo_pn.pos_x = pointer.x - bmap_width(dblPtInfo_pn.bmap) - 3;
		dblPtInfo_pn.pos_y = pointer.y - bmap_height(dblPtInfo_pn.bmap) - 3;
		wait(1);
	}
}

//*****************************************
//
//Hide all Info Panels
//
//*****************************************
function all_off {
	bigGunInfo_flag = 0;
	malletInfo_flag = 0;
	pwrUpInfo_flag = 0;
	
	malletInfo_pn.pos_y = -500;
	bigGunInfo_pn.pos_y = -500;
	
	noneInfo_pn.pos_y = -500;
	spdUpInfo_pn.pos_y = -500;
	invincibleInfo_pn.pos_y = -500;
	invisibleInfo_pn.pos_y = -500;
	dblPtInfo_pn.pos_y = -500;
	wpnUpInfo_pn.pos_y = -500;
}

//*****************************************
//
//Align all the Panels
//
//*****************************************
function position_pn
{
	main_pn.pos_x = (screen_size.x - bmap_width(main_pn.bmap))/2;
	main_pn.pos_y = 0;
	
	btm_left_pan.pos_x = 0; 
	btm_left_pan.pos_y = (screen_size.y - bmap_height(btm_left_pan.bmap));
	
	btm_right_pan.pos_x = (screen_size.x - bmap_width(btm_right_pan.bmap));
	btm_right_pan.pos_y = (screen_size.y - bmap_height(btm_right_pan.bmap));
	
	red_ptr.pos_x = (screen_size.x - bmap_width(btm_right_pan.bmap) + 5);
	select_mallet();
	showScore(-1);
	fog_color = 0;
}

//*****************************************
//
//Mouse Control
//
//*****************************************
function mouse_toggle() {
	MOUSE_MODE += 2;
	if (MOUSE_MODE > 2) // was it already on?
	{  
		MOUSE_MODE=0;
		all_off();
	}
	while (MOUSE_MODE > 0) // move it over the screen
	{  
		MOUSE_POS.X = POINTER.X;
		MOUSE_POS.Y = POINTER.Y;
		wait(1);
	}
}
//*****************************************
//
//Win and loss condition
//
//*****************************************
function check_game_end {
	start_timer();
	updateAI_pts();
	while(1){
		update_time();
		
		if(timeleft <= 0){
			//sys_exit("GG noob");
			stop_main();
			MOUSE_MODE = 2;
			mouse_on();
			if(TOTAL_CHIX > blackfox_pts){
				showWinner();
				
			}
			else{
				showLoser();
			}
		}
		wait(1);
	}
}

function update_time {
	if(pauseGame == 0){
		timeleft = gametime - total_secs;
	}
}

function start_timer{
	gametime = gametime + total_secs;
}
function pause_toggle(){

	if(pauseGame == 0){
		//pause game
		pause();
	}
	else{
		//unpause game
		unpause();
	}
}
function unpause {
	unpauseBFoxPts();
	freeze_mode = 0;
	fog_color = 0;
	gametime = timeleft + total_secs;
	pauseGame = 0;
}

function pause {
	pauseBFoxPts();
	freeze_mode = 1;
	camera.fog_start = 100;
	fog_color = 1;
	pauseGame = 1;
}
function updateAI_pts{
	while (1){
		if(blackfox_valid == 1){
			
			Blackfox_pts += CPU_pts_factor; // Linear increment
			//		CPU_pts_factor += CPU_pts_factor; //exponential increase of pts
			//wait(-1);
		}
		wait(-1);
	}
}

function pauseBFoxPts(){
	pauseholder = blackfox_valid;
	blackfox_valid = 0;
}

function unpauseBfoxPts(){
	if(Blackfox_valid == 0){
		Blackfox_valid = pauseholder;
	}
}

function toggleBlackFox{
	if (Blackfox_valid == 0){
		Blackfox_valid = 1;
	}
	else {
		Blackfox_valid = 0;
	}
}

function setBedros {
	Blackfox_valid = 1;
}
//*****************************************
//
//Misc or outdated functions
//
//*****************************************
panel winnerPanel {
	bmap = winner_img;
	digits 120, 90, "White Chickens : %-0.f", arial_28, 1, WHITE_CHIX;
	digits 120, 150, "Red Chickens   : %-0.f", arial_28, 1, RED_CHIX;
	digits 120, 210, "Gold Chickens  : %-0.f", arial_28, 1, GOLD_CHIX;
	digits 120, 270, "Black Chickens : %-0.f", arial_28, 1, BLACK_CHIX;
	digits 120, 350, "Fedor's Score : %-0.f", arial_36, 1, TOTAL_CHIX;
	digits 120, 430, "Bedros' Score : %-0.f", arial_36, 1, Blackfox_pts;
	layer = 9;
	on_click = toggleHighScore();
	flags = overlay;
}
panel loserPanel {
	bmap = loser_img;
	digits 120, 90, "White Chickens : %-0.f", arial_28, 1, WHITE_CHIX;
	digits 120, 150, "Red Chickens   : %-0.f", arial_28, 1, RED_CHIX;
	digits 120, 210, "Gold Chickens  : %-0.f", arial_28, 1, GOLD_CHIX;
	digits 120, 270, "Black Chickens : %-0.f", arial_28, 1, BLACK_CHIX;
	digits 120, 350, "Fedor's Score : %-0.f", arial_36, 1, TOTAL_CHIX;
	digits 120, 430, "Bedros' Score : %-0.f", arial_36, 1, Blackfox_pts;
	layer = 9;
	on_click = toggleHighScore();
	flags = overlay;
}


function showScore(isWinner){
	
	
	if (isWInner < 0){
		winnerPanel.visible = off;
		loserPanel.visible = off;
	} 
	
	if (isWinner == 1){
		winnerPanel.visible = on;
		loserPanel.visible = off;
		winnerPanel.pos_x = (screen_size.x - bmap_width(winnerPanel.bmap))/2;
		winnerPanel.pos_y = (screen_size.y - bmap_height(winnerPanel.bmap))/2;
	}
	
	if (isWinner == 0) {
		loserPanel.visible = on;
		winnerPanel.visible = off;
		loserPanel.pos_x = (screen_size.x - bmap_width(loserPanel.bmap))/2;
		loserPanel.pos_y = (screen_size.y - bmap_height(loserPanel.bmap))/2;
	}
	
}
function showWinner{
	updateHighScore();
	play_win();
	pause();
	showScore(1);
	
}

function showLoser{
	updateHighScore();
	play_lose();
	pause();
	showScore(0);
}
function removeScorePanel{
	unpause();
	showScore(-1);
}
function clear_flags {
	panel	1 = 0;
}
//*****************************************
//
//High Score panel + functions
//
//*****************************************

panel highScore_pn {
	bmap = highscore_img;
	
	//	digits = 65, 10, 	"1st: ", 	arial_36, 1, 0;
	//	digits = 65, 30, 	"2nd: ", 	arial_36, 1, 0;
	//	digits = 65, 50, 	"3rd: ", 	arial_36, 1, 0;
	//	digits = 65, 70, 	"4th: ", 	arial_36, 1, 0;
	//	digits = 65, 90, 	"5th: ", 	arial_36, 1, 0;
	//	
	digits = 350, 110, "%0.f", 	arial_36, 1, highScore[0];
	digits = 350, 182, "%0.f", 	arial_36, 1, highScore[1];
	digits = 350, 254, "%0.f", 	arial_36, 1, highScore[2];
	digits = 350, 326, "%0.f", 	arial_36, 1, highScore[3];
	digits = 350, 408, "%0.f", 	arial_36, 1, highScore[4];
	
	flags = overlay;
	//	digits = 65, 110, 	"Bedros' pts: %0.f", 	arial_20, 1, blackfox_pts; 
	//	digits = 65, 130, 	"Bedros valid: %0.f", 	arial_20, 1, blackfox_valid; 
	on_click = show_end();
	
}
function toggleHighScore{
	winnerPanel.visible = off;
	loserPanel.visible = off;
	if(highScore_pn.visible == ON){
		hideHighScore();
	}
	else {
		showHighScore();
	}
}
}
function showHighScore() {
highScore_pn.pos_x = (screen_size.x - bmap_width(winnerPanel.bmap))/2;
highScore_pn.pos_y = (screen_size.y - bmap_height(winnerPanel.bmap))/2;
highScore_pn.visible = on;
}

function hideHighScore() {

highScore_pn.visible = off;
}

function writeHighScore() {
var i;

highScoreFile = file_open_write("logs\\highscore.txt");
i=0;
while(i<5){
	str_for_num(str_score, highScore[i]);
	file_str_write(highScoreFile, str_score);
	file_str_write(highScoreFile, ",");
	i+=1;
}
file_close(highScoreFile);
}

function readHighScore() {
var i;
highScoreFile = file_open_read("logs\\highscore.txt");
i=0;

while(i<5){
	file_str_read(highScoreFile, str_score);
	highScore[i] = str_to_num(str_score);
	i+=1;
}
file_close(highScoreFile);
}

function updateHighScore() {
if(TOTAL_CHIX > highScore[4]){
	if(highScore[3] > TOTAL_CHIX){ 
		highScore[4] = TOTAL_CHIX; //new score is 5th place
		return;		
	}
	highScore[4] = highScore[3];
	
	if(highScore[2] > TOTAL_CHIX){ 
		highScore[3] = TOTAL_CHIX; //new score is 4th place
		return;
	}
	highScore[3] = highScore[2];
	
	if(highScore[1] > TOTAL_CHIX){
		highScore[2] = TOTAL_CHIX; //new score is 3rd place
		return;
	}
	highScore[2] = highScore[1];
	
	if(highScore[0] > TOTAL_CHIX){
		highScore[1] = TOTAL_CHIX; //new score is 2nd place
		return;
	}
	highScore[1] = highScore[0]; //new score is 1st place
	

	highScore[0] = TOTAL_CHIX;
	writeHighScore();
}
}
function show_end()
{
winnerPanel.visible = off;
loserPanel.visible = off;
highScore_pn.visible = off;
stop_main();
writeHighScore();
end_game.visible = on;
end_game2.visible = on;
}
function help_menu{
show_control();
}
function quit{
sys_exit("Thank you for playing");
wait (3);
}
panel chicken_pn
{
bmap = top_img;
pos_x = 0;
pos_y = -500;
digits 0,0, "this is the chicken pane", arial_28, 1, 0;
layer = 9;
//flags = VISIBLE;
}