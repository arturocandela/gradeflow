<?php
// Creates fresh synthetic courses only. Never run outside the isolated lab.
define('CLI_SCRIPT', true); require('/var/www/html/config.php');
require_once($CFG->dirroot.'/course/lib.php'); require_once($CFG->libdir.'/gradelib.php');
if($CFG->wwwroot!=='http://localhost:8282'||$CFG->dbhost!=='db'||$CFG->dbname!=='gradeflow')throw new RuntimeException('Fuera del laboratorio');
$input=json_decode(stream_get_contents(STDIN),true,512,JSON_THROW_ON_ERROR);
$suffix=$input['suffix']??'';if(!preg_match('/^[1-9]\d{0,2}$/',$suffix))throw new RuntimeException('Sufijo inválido');
$models=$input['models']??[];if(count($models)!==2)throw new RuntimeException('Modelos inválidos');
foreach(array_keys($models) as $name){if(!in_array($name,['EXCEL','SHARED'],true)||$DB->record_exists('course',['shortname'=>'GF-WEIGHT-'.$name.$suffix]))throw new RuntimeException('Fixture ya existente o inválida');}
\core\session\manager::set_user(get_admin());$output=[];
foreach($models as $name=>$rows){
 $groups=[];$seen=[];$total=0;
 foreach($rows as $r){$sa=$r['sa'];$code=$r['instrument'];$weight=$r['weight'];if(!preg_match('/^SA[1-9]\d*$/',$sa)||!preg_match('/^[A-Za-z0-9.\-]+$/',$code)||!is_int($weight)||$weight<=0)throw new RuntimeException('Fila inválida');if(isset($seen[$code])&&$seen[$code]!==$sa)throw new RuntimeException('Instrumento presente en varias SA');$seen[$code]=$sa;$groups[$sa][$code]=($groups[$sa][$code]??0)+$weight;$total+=$weight;}
 if($total!==10000)throw new RuntimeException('Pesos no suman 100%');
 $course=create_course((object)['fullname'=>'GradeFlow pesos '.$name.' '.$suffix,'shortname'=>'GF-WEIGHT-'.$name.$suffix,'category'=>1]);
 $root=grade_category::fetch_course_category($course->id);$root->aggregation=GRADE_AGGREGATE_WEIGHTED_MEAN;$root->aggregateonlygraded=1;$root->update('gradeflow-lab');
 $rootitem=$root->get_grade_item();$rootitem->grademin=0;$rootitem->grademax=10;$rootitem->gradepass=5;$rootitem->update('gradeflow-lab');
 $instance=$DB->get_record('enrol',['courseid'=>$course->id,'enrol'=>'manual'],'*',MUST_EXIST);$role=$DB->get_record('role',['shortname'=>'student'],'*',MUST_EXIST);$items=[];
 foreach($groups as $sa=>$instruments){
  $group=new grade_category(['courseid'=>$course->id,'fullname'=>$sa,'aggregation'=>GRADE_AGGREGATE_WEIGHTED_MEAN,'aggregateonlygraded'=>1],false);$group->insert();
  $gitem=$group->get_grade_item();$gitem->grademin=0;$gitem->grademax=10;$gitem->gradepass=5;$gitem->aggregationcoef=array_sum($instruments);$gitem->update('gradeflow-lab');
  foreach($instruments as $code=>$weight){
   $category=new grade_category(['courseid'=>$course->id,'fullname'=>$code,'parent'=>$group->id,'aggregation'=>GRADE_AGGREGATE_WEIGHTED_MEAN,'aggregateonlygraded'=>1],false);$category->insert();
   $ci=$category->get_grade_item();$ci->grademin=0;$ci->grademax=10;$ci->gradepass=5;$ci->aggregationcoef=$weight;$ci->update('gradeflow-lab');
   $item=new grade_item(['courseid'=>$course->id,'categoryid'=>$category->id,'itemtype'=>'manual','itemname'=>'Actividad sintética '.$code,'idnumber'=>'GF-W-'.$code,'gradetype'=>GRADE_TYPE_VALUE,'grademin'=>0,'grademax'=>10,'aggregationcoef'=>1],false);$item->insert('gradeflow-lab');$items[$code]=$item;
  }
 }
 $codes=array_keys($items);$firstsa=array_key_first($groups);$within=array_keys($groups[$firstsa]);if(count($within)<2)throw new RuntimeException('Fixture necesita dos instrumentos en primera SA');
 $students=[];for($i=0;$i<20;$i++){
  $username='gfvacioalumno'.($i===0?'':sprintf('%02d',$i+1));$u=$DB->get_record('user',['username'=>$username],'*',MUST_EXIST);enrol_get_plugin('manual')->enrol_user($instance,$u->id,$role->id);
  $scenario=$i===0?4:$i%4;$values=[];$states=[];foreach($codes as $j=>$code){$mark=(($i*17+$j*13)%101)/10;$state='done';if($scenario===1&&$code===$within[0])$mark=null;if($scenario===2&&isset($groups[$firstsa][$code])){$mark=null;$state='pending';}if($scenario===3&&$code===$within[0]){$mark=null;$state='pending';}if($scenario===4&&$code===$within[0])$state='pending';$states[$code]=$state;$values[$code]=$mark;if($mark!==null)$items[$code]->update_final_grade($u->id,$mark,'gradeflow-lab');}
  $students[]=['scenario'=>$scenario,'id'=>$u->id,'values'=>$values,'states'=>$states];
 }
 grade_regrade_final_grades($course->id);$root=grade_category::fetch_course_category($course->id);$rootitem=$root->get_grade_item();
 foreach($groups as $sa=>$instruments){
  $group=grade_category::fetch(['courseid'=>$course->id,'fullname'=>$sa]);$gi=$group->get_grade_item();
  if((int)$group->aggregation!==GRADE_AGGREGATE_WEIGHTED_MEAN||(int)$group->aggregateonlygraded!==1||(float)$gi->aggregationcoef!==(float)array_sum($instruments))throw new RuntimeException('Coeficiente SA no verificado');
  foreach($instruments as $code=>$weight){$cat=grade_category::fetch(['courseid'=>$course->id,'fullname'=>$code]);$ci=$cat->get_grade_item();if((int)$cat->parent!==(int)$group->id||(float)$ci->aggregationcoef!==(float)$weight||(float)$ci->grademax!==10.0)throw new RuntimeException('Coeficiente de instrumento no verificado');}
 }

 foreach($students as &$st){$g=$DB->get_record('grade_grades',['itemid'=>$rootitem->id,'userid'=>$st['id']]);$st['moodle']=$g&&$g->finalgrade!==null?(float)$g->finalgrade:null;unset($st['id']);}unset($st);
 $output[$name]=['groups'=>$groups,'students'=>$students];
}
echo json_encode($output,JSON_THROW_ON_ERROR);
