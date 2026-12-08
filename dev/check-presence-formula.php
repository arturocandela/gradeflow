<?php
// Experimental native formulas in a fresh synthetic local course only.
define('CLI_SCRIPT', true); require('/var/www/html/config.php');
require_once($CFG->dirroot.'/course/lib.php'); require_once($CFG->dirroot.'/user/lib.php'); require_once($CFG->libdir.'/gradelib.php');
if($CFG->wwwroot!=='http://localhost:8282'||$CFG->dbhost!=='db'||$CFG->dbname!=='gradeflow')throw new RuntimeException('Fuera del laboratorio');
$s=getenv('GRADEFLOW_FIXTURE_SUFFIX'); if(!preg_match('/^[1-9]\d{0,2}$/',$s))throw new RuntimeException('Sufijo inválido');
$short='GF-PRESENCE-'.$s; if($DB->record_exists('course',['shortname'=>$short]))throw new RuntimeException('Curso ya existe');
$admin=get_admin(); \core\session\manager::set_user($admin);
$course=create_course((object)['fullname'=>'GradeFlow presencia sintética '.$s,'shortname'=>$short,'category'=>1]);
$instance=$DB->get_record('enrol',['courseid'=>$course->id,'enrol'=>'manual'],'*',MUST_EXIST);$role=$DB->get_record('role',['shortname'=>'student'],'*',MUST_EXIST);
$teachername='gfpteacher'.$s;if($DB->record_exists('user',['username'=>$teachername]))throw new RuntimeException('Docente ya existe');
$teacherid=user_create_user((object)['username'=>$teachername,'password'=>'LocalGradeFlow!2026','firstname'=>'Docente','lastname'=>'Prueba presencia '.$s,'email'=>$teachername.'@example.invalid','confirmed'=>1,'mnethostid'=>1]);
$teacherrole=$DB->get_record('role',['shortname'=>'editingteacher'],'*',MUST_EXIST);enrol_get_plugin('manual')->enrol_user($instance,$teacherid,$teacherrole->id);
if(is_siteadmin($teacherid)||!has_capability('moodle/grade:manage',context_course::instance($course->id),$teacherid)||count(enrol_get_users_courses($teacherid,true))!==1)throw new RuntimeException('Permisos docentes inesperados');
$root=grade_category::fetch_course_category($course->id);$root->aggregation=GRADE_AGGREGATE_WEIGHTED_MEAN;$root->aggregateonlygraded=1;$root->update('gradeflow-lab');$rootitem=$root->get_grade_item();$rootitem->grademax=10;$rootitem->update('gradeflow-lab');
$scale=new grade_scale(['courseid'=>$course->id,'userid'=>$admin->id,'name'=>'No hecho / Hecho','scale'=>'No hecho,Hecho','description'=>'Escala sintética','descriptionformat'=>1],false);$scale->insert();
function makeitem($cid,$name,$max=10,$scaleid=null,$categoryid=null){$d=['courseid'=>$cid,'itemtype'=>'manual','itemname'=>'Sintético '.$name,'idnumber'=>'GF-P-'.$name,'gradetype'=>$scaleid===null?GRADE_TYPE_VALUE:GRADE_TYPE_SCALE,'grademin'=>0,'grademax'=>$max,'aggregationcoef'=>0];if($scaleid!==null)$d['scaleid']=$scaleid;if($categoryid!==null)$d['categoryid']=$categoryid;$item=new grade_item($d,false);$item->insert('gradeflow-lab');return $item;}
$mode=getenv('GRADEFLOW_INPUT_TYPE')?:'manual';if(!in_array($mode,['manual','category','category-include-empty'],true))throw new RuntimeException('Modo inválido');
if($mode==='category'||$mode==='category-include-empty'){
 $cat=new grade_category(['courseid'=>$course->id,'fullname'=>'Instrumento sintético','aggregation'=>GRADE_AGGREGATE_WEIGHTED_MEAN,'aggregateonlygraded'=>$mode==='category'?1:0],false);$cat->insert();
 $atotal=$cat->get_grade_item();$atotal->idnumber='GF-P-A';$atotal->aggregationcoef=4;$atotal->grademin=0;$atotal->grademax=10;$atotal->update('gradeflow-lab');
 $a=makeitem($course->id,'Araw',10,null,$cat->id);$a->aggregationcoef=1;$a->update('gradeflow-lab');
}else{$a=makeitem($course->id,'A');$a->aggregationcoef=4;$a->update('gradeflow-lab');}
$b=makeitem($course->id,'B');$b->aggregationcoef=6;$b->update('gradeflow-lab');$sa=makeitem($course->id,'SA',10,$scale->id);$sb=makeitem($course->id,'SB',10,$scale->id);
$pa=makeitem($course->id,'PA',1);$pb=makeitem($course->id,'PB',1);$pa->set_calculation('=1+0*[[GF-P-A]]');$pb->set_calculation('=1+0*[[GF-P-B]]');
$est=makeitem($course->id,'estimate');$ready=makeitem($course->id,'ready',1);$fund=makeitem($course->id,'fundamental',1);
$den='(4*([[GF-P-SA]]==2)+6*([[GF-P-SB]]==2))';
$missing='or(and([[GF-P-SA]]==2,[[GF-P-PA]]==0),and([[GF-P-SB]]==2,[[GF-P-PB]]==0),'.$den.'==0)';
$numerator='(4*([[GF-P-SA]]==2)*[[GF-P-A]]+6*([[GF-P-SB]]==2)*[[GF-P-B]])';
$unsafe=getenv('GRADEFLOW_EXPERIMENT_DIVZERO')==='1';
$est->set_calculation('='.$numerator.'/(max(1,'.$den.')'.($unsafe?'*if('.$missing.',0,1)':'').')');
$ready->set_calculation('=if('.$missing.',0,1)');
$fund->set_calculation('=if(and([[GF-P-SA]]==2,[[GF-P-PA]]==1,[[GF-P-A]]<5),1,0)');
$cases=[
 ['a'=>0,'sa'=>2,'b'=>8,'sb'=>2],['a'=>null,'sa'=>2,'b'=>8,'sb'=>2],
 ['a'=>4,'sa'=>2,'b'=>8,'sb'=>2],['a'=>5,'sa'=>2,'b'=>8,'sb'=>2],
 ['a'=>null,'sa'=>1,'b'=>8,'sb'=>2],['a'=>9,'sa'=>1,'b'=>8,'sb'=>2],
 ['a'=>9,'sa'=>null,'b'=>8,'sb'=>2],['a'=>null,'sa'=>null,'b'=>null,'sb'=>null],
 ['a'=>8,'sa'=>2,'b'=>null,'sb'=>1],['a'=>8,'sa'=>2,'b'=>null,'sb'=>2],
 ['a'=>0,'sa'=>2,'b'=>0,'sb'=>2],['a'=>null,'sa'=>2,'b'=>null,'sb'=>1],
 ['a'=>10,'sa'=>2,'b'=>10,'sb'=>2],['a'=>0,'sa'=>2,'b'=>null,'sb'=>1],
 ['a'=>4,'sa'=>2,'b'=>0,'sb'=>2],['a'=>null,'sa'=>1,'b'=>0,'sb'=>2],
];
foreach($cases as $i=>&$c){$u=$DB->get_record('user',['username'=>'gfvacioalumno'.($i===0?'':sprintf('%02d',$i+1))],'*',MUST_EXIST);enrol_get_plugin('manual')->enrol_user($instance,$u->id,$role->id);foreach(['a'=>$a,'sa'=>$sa,'b'=>$b,'sb'=>$sb] as $k=>$item)if($c[$k]!==null)$item->update_final_grade($u->id,$c[$k],'gradeflow-lab');$c['id']=$u->id;}unset($c);
grade_regrade_final_grades($course->id);
function grade($item,$userid){global $DB;$g=$DB->get_record('grade_grades',['itemid'=>$item->id,'userid'=>$userid]);return $g&&$g->finalgrade!==null?(float)$g->finalgrade:null;}
$pending=$DB->count_records('grade_items',['courseid'=>$course->id,'needsupdate'=>1]);
if($unsafe){if(!$pending)throw new RuntimeException('No se reprodujo el bloqueo de recálculo');echo 'División por cero: '.$pending.' ítems quedan pendientes de recálculo. No usar como fórmula de producción.',"\n";exit;}
if($pending)throw new RuntimeException('El recálculo dejó ítems pendientes: '.$pending);

if($mode==='category-include-empty'){
 $case=$cases[1];$raw=grade($a,$case['id']);$total=grade($atotal,$case['id']);$presence=grade($pa,$case['id']);$result=grade($est,$case['id']);
 echo 'Categoría que incluye vacíos: actividad '.json_encode($raw).', total '.json_encode($total).', presencia '.json_encode($presence).', estimación '.json_encode($result)."\n";
 if($raw!==null)throw new RuntimeException('La actividad debía estar sin nota');if($total===null&&$presence!==null||$total!==null&&$presence!==1.0)throw new RuntimeException('Indicador no coincide con el total de categoría');
 exit;
}
// The site fixture uses zero coefficients for every helper and state: check the official
// course total only sees the weighted source grades, regardless of GradeFlow states.
foreach($cases as $i=>$c){
 $sum=0;$w=0;foreach([['a',4],['b',6]] as [$key,$weight])if($c[$key]!==null){$sum+=$c[$key]*$weight;$w+=$weight;}
 $want=$w?$sum/$w:null;$actual=grade($rootitem,$c['id']);
 if(($want===null)!==($actual===null)||$want!==null&&abs($want-$actual)>0.00002)throw new RuntimeException('El total oficial incluyó controles o auxiliares, caso '.($i+1));
}
function expected($c){$sum=0;$w=0;foreach([['a','sa',4],['b','sb',6]] as [$v,$s,$weight]){if($c[$s]!==2)continue;if($c[$v]===null)return null;$sum+=$c[$v]*$weight;$w+=$weight;}return $w?$sum/$w:null;}
$results=[];
foreach($cases as $i=>$c){
 $actual=grade($est,$c['id']);$want=expected($c);$valid=grade($ready,$c['id']);
 if($want===null){if($valid===1.0)throw new RuntimeException('Se declaró válido un dato incompleto, caso '.($i+1));}
 else if($valid!==1.0||$actual===null||abs($want-$actual)>0.00002)throw new RuntimeException('Estimación incorrecta caso '.($i+1).': '.json_encode([$want,$actual,$valid]));
 $presence=grade($pa,$c['id']);if($c['a']!==null&&$presence!==1.0)throw new RuntimeException('Presencia no detectada caso '.($i+1));if($c['a']===null&&$presence!==null)throw new RuntimeException('Ausencia no detectada caso '.($i+1));
 $got=grade($fund,$c['id']);$results[]=['a'=>$c['a'],'sa'=>$c['sa'],'b'=>$c['b'],'sb'=>$c['sb'],'estimate'=>$actual,'ready'=>$valid,'fundamental'=>$got];$isfailed=$c['sa']===2&&$c['a']!==null&&$c['a']<5;if($isfailed&&$got!==1.0||!$isfailed&&$got!==null&&$got!==0.0)throw new RuntimeException('Fundamental incorrecta caso '.($i+1));
}
// Check both changes and a return to absent, using the same synthetic student.
$id=$cases[1]['id'];$a=new grade_item(['id'=>$a->id]);$a->update_final_grade($id,0,'gradeflow-lab');grade_regrade_final_grades($course->id);if(grade($pa,$id)!==1.0||grade($ready,$id)!==1.0||abs(grade($est,$id)-4.8)>0.00002)throw new RuntimeException('Recalculo de cero incorrecto');
$a=new grade_item(['id'=>$a->id]);$a->update_final_grade($id,null,'gradeflow-lab');grade_regrade_final_grades($course->id);if(grade($pa,$id)!==null||grade($ready,$id)===1.0)throw new RuntimeException('Recalculo de ausencia incorrecto');
if(getenv('GRADEFLOW_TEST_OVERRIDE')==='1'){
 $id=$cases[0]['id'];$presencegrade=new grade_grade(['itemid'=>$pa->id,'userid'=>$id]);$presencegrade->grade_item=$pa;
 if(!$presencegrade->set_overridden(true))throw new RuntimeException('No se pudo preparar la excepción sintética');
 $a=new grade_item(['id'=>$a->id]);$a->update_final_grade($id,null,'gradeflow-lab');grade_regrade_final_grades($course->id);
 if(grade($pa,$id)!==1.0||grade($ready,$id)!==1.0)throw new RuntimeException('No se reprodujo el indicador obsoleto');
 echo "Excepción manual en auxiliar: presencia y validez permanecen erróneamente activas tras borrar la nota.\n";
}
if(getenv('GRADEFLOW_JSON_RESULTS')==='1')echo json_encode($results,JSON_THROW_ON_ERROR),"\n";else echo 'Modo '.$mode.': '.count($cases).' casos, indicador de validez y recálculo verificados; total oficial excluye auxiliares mediante coeficiente 0.',"\n";
