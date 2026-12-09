<?php
// Fresh synthetic local course, experimental formulas only; never use in production.
define('CLI_SCRIPT',true);require('/var/www/html/config.php');require_once($CFG->dirroot.'/course/lib.php');require_once($CFG->dirroot.'/user/lib.php');require_once($CFG->libdir.'/gradelib.php');
if($CFG->wwwroot!=='http://localhost:8282'||$CFG->dbhost!=='db'||$CFG->dbname!=='gradeflow')throw new RuntimeException('Fuera del laboratorio');
$s=getenv('GRADEFLOW_FIXTURE_SUFFIX');if(!preg_match('/^[1-9]\d{0,2}$/',$s))throw new RuntimeException('Sufijo inválido');$short='GF-MULTIRA-'.$s;$teachername='gfmteacher'.$s;
if($DB->record_exists('course',['shortname'=>$short])||$DB->record_exists('user',['username'=>$teachername]))throw new RuntimeException('Fixture ya existente');
$admin=get_admin();\core\session\manager::set_user($admin);$course=create_course((object)['fullname'=>'GradeFlow multi RA sintético '.$s,'shortname'=>$short,'category'=>1]);
$instance=$DB->get_record('enrol',['courseid'=>$course->id,'enrol'=>'manual'],'*',MUST_EXIST);$studentrole=$DB->get_record('role',['shortname'=>'student'],'*',MUST_EXIST);$teacherrole=$DB->get_record('role',['shortname'=>'editingteacher'],'*',MUST_EXIST);
$tid=user_create_user((object)['username'=>$teachername,'password'=>'LocalGradeFlow!2026','firstname'=>'Docente','lastname'=>'Multi RA '.$s,'email'=>$teachername.'@example.invalid','confirmed'=>1,'mnethostid'=>1]);enrol_get_plugin('manual')->enrol_user($instance,$tid,$teacherrole->id);
if(is_siteadmin($tid)||!has_capability('moodle/grade:manage',context_course::instance($course->id),$tid)||count(enrol_get_users_courses($tid,true))!==1)throw new RuntimeException('Docente inesperado');
$root=grade_category::fetch_course_category($course->id);$root->aggregation=GRADE_AGGREGATE_WEIGHTED_MEAN;$root->aggregateonlygraded=1;$root->update('gradeflow-lab');
$scale=new grade_scale(['courseid'=>$course->id,'userid'=>$admin->id,'name'=>'No hecho / Hecho','scale'=>'No hecho,Hecho','description'=>'Escala sintética','descriptionformat'=>1],false);$scale->insert();
function mi($cid,$name,$max=10,$scale=null,$parent=null){$d=['courseid'=>$cid,'itemtype'=>'manual','itemname'=>'Sintético '.$name,'idnumber'=>'GF-X-'.$name,'gradetype'=>$scale===null?GRADE_TYPE_VALUE:GRADE_TYPE_SCALE,'grademin'=>0,'grademax'=>$max,'aggregationcoef'=>0];if($scale!==null)$d['scaleid']=$scale;if($parent!==null)$d['categoryid']=$parent;$i=new grade_item($d,false);$i->insert('gradeflow-lab');return $i;}
function ref($s){return '[[GF-X-'.$s.']]';}function sumx($xs){return '('.implode('+',$xs?:['0']).')';}
$marks=[];$states=[];$presence=[];
foreach(['A','B','C','D'] as $name){
 $cat=new grade_category(['courseid'=>$course->id,'fullname'=>'Instrumento '.$name,'aggregation'=>GRADE_AGGREGATE_WEIGHTED_MEAN,'aggregateonlygraded'=>1],false);$cat->insert();$total=$cat->get_grade_item();$total->idnumber='GF-X-'.$name;$total->grademax=10;$total->aggregationcoef=0;$total->update('gradeflow-lab');
 $marks[$name]=mi($course->id,'RAW'.$name,10,null,$cat->id);$marks[$name]->aggregationcoef=1;$marks[$name]->update('gradeflow-lab');$states[$name]=mi($course->id,'S'.$name,10,$scale->id);$presence[$name]=mi($course->id,'P'.$name,1);$presence[$name]->set_calculation('=1+0*'.ref($name));
}
$groups=['RA1'=>[['A',20,true],['B',30,false]],'RA2'=>[['A',0,true],['C',40,false],['D',0,true]],'RA3'=>[['A',10,false]]];$ratings=[];
foreach($groups as $ra=>$rows){
 $visibleDen=[];$visibleNum=[];$done=[];$missing=[];$faults=[];$fundmissing=[];$fundpending=[];
 foreach($rows as [$n,$w,$fund]){$v=ref($n);$p=ref('P'.$n);$d='('.ref('S'.$n).'==2)';$visibleDen[]=$w.'*'.$p;$visibleNum[]=$w.'*'.$v.'*'.$p;$done[]=$d;if($w>0)$missing[]=$d.'*('.$p.'==0)';if($fund){$faults[]=$d.'*'.$p.'*('.$v.'<5)';$fundmissing[]=$d.'*('.$p.'==0)';$fundpending[]='(1-'.$d.')';}}
 $vd=sumx($visibleDen);$vn=sumx($visibleNum);$ratings[$ra.'-value']=mi($course->id,$ra.'-value');$ratings[$ra.'-value']->set_calculation('='.$vn.'/max(1,'.$vd.')');
 $ratings[$ra.'-has']=mi($course->id,$ra.'-has',1);$ratings[$ra.'-has']->set_calculation('=if('.$vd.'>0,1,0)');
 $ratings[$ra.'-fault']=mi($course->id,$ra.'-fault',1);$ratings[$ra.'-fault']->set_calculation('=if('.sumx($faults).'>0,1,0)');
 $ratings[$ra.'-fmissing']=mi($course->id,$ra.'-fmissing',1);$ratings[$ra.'-fmissing']->set_calculation('=if('.sumx($fundmissing).'>0,1,0)');
 $ratings[$ra.'-fpending']=mi($course->id,$ra.'-fpending',1);$ratings[$ra.'-fpending']->set_calculation($fundpending?'=if('.sumx($fundpending).'>0,1,0)':'=0*'.ref('SA'));
}
// Absolute module weights sum shared A contributions once: 20 + 0 + 10 = 30.
$moduleWeights=['A'=>30,'B'=>30,'C'=>40];$num=[];$den=[];$miss=[];
foreach($moduleWeights as $n=>$w){$done='('.ref('S'.$n).'==2)';$num[]=$w.'*'.$done.'*'.ref($n);$den[]=$w.'*'.$done;$miss[]=$done.'*('.ref('P'.$n).'==0)';}
$den=sumx($den);$num=sumx($num);$miss=sumx($miss);
$raw=mi($course->id,'module');$raw->set_calculation('='.$num.'/max(1,'.$den.')');
$ready=mi($course->id,'ready',1);$ready->set_calculation('=if(or('.$den.'==0,'.$miss.'>0),0,1)');
$rounded=mi($course->id,'rounded');$r=ref('module');$rounded->set_calculation('=if(and('.$r.'>=4,'.$r.'<5),floor('.$r.'),floor('.$r.'+0.5))');
// Optional fully evaluated RA cap, using per-RA fundamental failure and missing markers.
$failedRA=[];foreach($groups as $ra=>$rows){$complete=[];$positiveMissing=[];foreach($rows as [$n,$w,$f]){$complete[]='('.ref('S'.$n).'==2)';if($w>0)$positiveMissing[]='('.ref('P'.$n).'==0)';}$failedRA[$ra]='and('.implode(',',$complete).','.sumx($positiveMissing).'==0,'.ref($ra.'-fmissing').'==0,or('.ref($ra.'-value').'<5,'.ref($ra.'-fault').'==1))';}
$cap=mi($course->id,'capped');$cap->set_calculation('=if(and('.ref('rounded').'>4,or('.implode(',',$failedRA).')),4,'.ref('rounded').')');
// Test RA2 independently: otherwise a different failed RA can mask a wrong RA2 cap.
$ra2value=ref('RA2-value');$ra2round='if(and('.$ra2value.'>=4,'.$ra2value.'<5),floor('.$ra2value.'),floor('.$ra2value.'+0.5))';
$ra2cap=mi($course->id,'RA2-cap');$ra2cap->set_calculation('=if(and('.$ra2round.'>4,'.$failedRA['RA2'].'),4,'.$ra2round.')');
$cases=[
 [0,2,8,2,8,2],[null,2,8,2,8,2],[4,2,8,2,8,2],[5,2,8,2,8,2],[null,1,8,2,8,2],
 [9,1,8,2,8,2],[9,null,8,2,8,2],[null,null,null,null,null,null],[8,2,null,1,4,2],[8,2,null,2,4,2],
 [8,2,8,2,8,2],[null,2,null,1,4,2],[10,2,10,2,10,2],[0,2,null,1,null,1],[0,2,0,2,0,2],
 [null,1,0,2,0,2],[4.5,2,4.5,2,4.5,2],[4.49,2,4.49,2,4.49,2],[5,2,0,2,10,2],[4,2,10,1,8,2]
];
foreach($cases as $i=>&$c){$c[]=$i===19?null:[null,0,4,5,8][$i%5];$c[]=$i===19?2:[2,2,2,1,null][$i%5];$u=$DB->get_record('user',['username'=>'gfvacioalumno'.($i===0?'':sprintf('%02d',$i+1))],'*',MUST_EXIST);enrol_get_plugin('manual')->enrol_user($instance,$u->id,$studentrole->id);foreach(['A'=>0,'B'=>2,'C'=>4,'D'=>6] as $n=>$j){if($c[$j]!==null)$marks[$n]->update_final_grade($u->id,$c[$j],'gradeflow-lab');if($c[$j+1]!==null)$states[$n]->update_final_grade($u->id,$c[$j+1],'gradeflow-lab');}$c[]=$u->id;}unset($c);
grade_regrade_final_grades($course->id);if($DB->count_records('grade_items',['courseid'=>$course->id,'needsupdate'=>1]))throw new RuntimeException('Recálculo incompleto');
function readgrade($item,$id){global $DB;$g=$DB->get_record('grade_grades',['itemid'=>$item->id,'userid'=>$id]);return $g&&$g->finalgrade!==null?(float)$g->finalgrade:null;}
$out=[];foreach($cases as $c){$id=array_pop($c);$result=['inputs'=>$c,'raw'=>readgrade($raw,$id),'ready'=>readgrade($ready,$id),'rounded'=>readgrade($rounded,$id),'capped'=>readgrade($cap,$id),'ra2cap'=>readgrade($ra2cap,$id),'ras'=>[]];foreach($groups as $ra=>$rows){$result['ras'][$ra]=[];foreach(['value','has','fault','fmissing','fpending'] as $k)$result['ras'][$ra][$k]=readgrade($ratings[$ra.'-'.$k],$id);} $out[]=$result;}
echo json_encode($out,JSON_THROW_ON_ERROR),"\n";
